import crypto from "crypto";
import Razorpay from "razorpay";
import { assertSupabase } from "../config/supabase.js";
import { mapOrderRow, mapProductRow } from "../utils/mappers.js";
import { emitStoreEvent } from "../utils/events.js";
import { pushAdminNotification } from "../utils/notifications.js";

// global variables
const DEFAULT_DELIVERY_CHARGES = 10;

const getShippingConfig = async (supabase) => {
  const { data } = await supabase
    .from("site_settings")
    .select("data")
    .eq("id", "main")
    .maybeSingle();
  return {
    shippingFee: Number(data?.data?.shippingFee ?? DEFAULT_DELIVERY_CHARGES),
    freeShippingThreshold: Number(data?.data?.freeShippingThreshold ?? 250),
  };
};

const getRazorpayClient = () => {
  const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  if (!keyId || !keySecret || keyId.includes("your_razorpay")) {
    return null;
  }
  return {
    keyId,
    keySecret,
    instance: new Razorpay({ key_id: keyId, key_secret: keySecret }),
  };
};

// Public payment configuration status (safe booleans only, no secrets)
const getPaymentConfig = (req, res) => {
  res.json({
    success: true,
    razorpayEnabled: Boolean(getRazorpayClient()),
    codEnabled: true,
  });
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const computeVerifiedOrderSummary = async (supabase, { items, couponCode }) => {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: "Your cart is empty." };
  }

  const productIds = [
    ...new Set(
      items
        .map((it) => it._id || it.id)
        .filter((id) => id && UUID_REGEX.test(String(id)))
    ),
  ];

  const productMap = new Map();
  if (productIds.length > 0) {
    const { data: prodRows, error: prodErr } = await supabase
      .from("products")
      .select("*")
      .in("id", productIds);
    if (prodErr) throw prodErr;
    for (const row of prodRows || []) {
      productMap.set(row.id, mapProductRow(row));
    }
  }

  let itemsSubtotal = 0;
  const verifiedItems = [];

  for (const item of items) {
    const pid = item._id || item.id;
    const qty = Math.max(1, Math.floor(Number(item.quantity || 1)));
    const dbProd = pid ? productMap.get(pid) : null;

    if (dbProd) {
      if (typeof dbProd.stock === "number" && dbProd.stock < qty) {
        return {
          error: `Insufficient stock for "${dbProd.name}" (${dbProd.stock} left).`,
        };
      }
      const sizePrice =
        item.size &&
        dbProd.sizePrices &&
        Number(dbProd.sizePrices[item.size]) > 0
          ? Number(dbProd.sizePrices[item.size])
          : Number(dbProd.price || 0);

      itemsSubtotal += sizePrice * qty;
      verifiedItems.push({
        ...item,
        _id: dbProd._id,
        name: dbProd.name,
        price: sizePrice,
        quantity: qty,
      });
    } else {
      const unitPrice = Math.max(0, Number(item.price || 0));
      itemsSubtotal += unitPrice * qty;
      verifiedItems.push({ ...item, price: unitPrice, quantity: qty });
    }
  }

  const { shippingFee, freeShippingThreshold } = await getShippingConfig(supabase);
  const deliveryFee = itemsSubtotal >= freeShippingThreshold ? 0 : shippingFee;

  let verifiedDiscount = 0;
  let appliedCouponCode = null;
  const cleanCode = String(couponCode || "").trim().toUpperCase();
  if (cleanCode) {
    const { data: coupon } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", cleanCode)
      .eq("active", true)
      .maybeSingle();

    if (coupon && itemsSubtotal >= Number(coupon.min_order || 0)) {
      verifiedDiscount = Math.round(
        (itemsSubtotal * Number(coupon.discount_percent || 0)) / 100
      );
      appliedCouponCode = coupon.code;
    }
  }

  const finalAmount = Math.max(
    0,
    Number((itemsSubtotal + deliveryFee - verifiedDiscount).toFixed(2))
  );

  return {
    verifiedItems,
    itemsSubtotal,
    deliveryFee,
    verifiedDiscount,
    appliedCouponCode,
    finalAmount,
  };
};

const adjustProductStock = async (supabase, items, direction = -1) => {
  const qtyByProduct = new Map();
  for (const item of items || []) {
    const productId = item._id || item.id;
    const qty = Number(item.quantity || 1);
    if (!productId || !UUID_REGEX.test(productId) || qty <= 0) continue;
    qtyByProduct.set(productId, (qtyByProduct.get(productId) || 0) + qty);
  }
  if (qtyByProduct.size === 0) return false;

  const ids = Array.from(qtyByProduct.keys());
  const { data: prods } = await supabase
    .from("products")
    .select("id, stock")
    .in("id", ids);

  if (!prods || prods.length === 0) return false;

  await Promise.all(
    prods.map((prod) => {
      const current = typeof prod.stock === "number" ? prod.stock : 0;
      const delta = qtyByProduct.get(prod.id) * direction;
      const nextStock = Math.max(0, current + delta);
      return supabase
        .from("products")
        .update({ stock: nextStock })
        .eq("id", prod.id);
    })
  );
  return true;
};

// Placing order using COD method
const placeOrder = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { userId, items, address, couponCode } = req.body;

    const summary = await computeVerifiedOrderSummary(supabase, {
      items,
      couponCode,
    });
    if (summary.error) {
      return res.json({ success: false, message: summary.error });
    }

    const { data: newOrder, error: insertErr } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        items: summary.verifiedItems,
        amount: summary.finalAmount,
        address,
        status: "Order Placed",
        payment_method: "cod",
        payment: false,
        date: Date.now(),
        coupon_code: summary.appliedCouponCode,
        discount_amount: summary.verifiedDiscount,
      })
      .select("*")
      .single();

    if (insertErr) throw insertErr;

    const [stockChanged, cartResult] = await Promise.all([
      adjustProductStock(supabase, summary.verifiedItems, -1),
      supabase.from("users").update({ cart_data: {} }).eq("id", userId),
    ]);

    if (cartResult.error) throw cartResult.error;

    emitStoreEvent("orders_changed", { action: "place", id: newOrder.id });
    if (stockChanged) emitStoreEvent("products_changed", { action: "stock" });

    const customerName =
      `${address?.firstName || ""} ${address?.lastName || ""}`.trim() ||
      "Customer";
    await pushAdminNotification(supabase, {
      type: "new_order",
      orderId: newOrder.id,
      title: `New Order #${String(newOrder.id).slice(-6).toUpperCase()}`,
      message: `${customerName} placed a COD order of ₹${Number(
        summary.finalAmount
      ).toLocaleString()} (${summary.verifiedItems.length} item${
        summary.verifiedItems.length === 1 ? "" : "s"
      }).`,
      meta: { amount: summary.finalAmount, paymentMethod: "cod" },
    });

    res.json({
      success: true,
      message: "Order placed",
      order: mapOrderRow(newOrder),
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Create Razorpay order (UPI / QR / Cards / Netbanking / Wallets)
const placeOrderRazorpay = async (req, res) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.json({
        success: false,
        message:
          "Razorpay is not configured on the server. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.",
      });
    }

    const supabase = assertSupabase();
    const { userId, items, address, couponCode, preferredMethod } = req.body;

    const summary = await computeVerifiedOrderSummary(supabase, {
      items,
      couponCode,
    });
    if (summary.error) {
      return res.json({ success: false, message: summary.error });
    }

    if (summary.finalAmount < 1) {
      return res.json({
        success: false,
        message: "Minimum payable amount for online payment is ₹1.",
      });
    }

    const { data: newOrder, error: insertErr } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        items: summary.verifiedItems,
        amount: summary.finalAmount,
        address,
        status: "Order Placed",
        payment_method: "Razorpay",
        payment: false,
        date: Date.now(),
        coupon_code: summary.appliedCouponCode,
        discount_amount: summary.verifiedDiscount,
      })
      .select("*")
      .single();

    if (insertErr) throw insertErr;

    const customerName =
      `${address?.firstName || ""} ${address?.lastName || ""}`.trim() ||
      "Customer";

    const options = {
      amount: Math.round(summary.finalAmount * 100), // INR paise
      currency: "INR",
      receipt: String(newOrder.id),
      notes: {
        orderId: String(newOrder.id),
        customerName,
        preferredMethod: String(preferredMethod || "all"),
      },
    };

    try {
      const rzpOrder = await rzp.instance.orders.create(options);
      return res.json({
        success: true,
        order: rzpOrder,
        dbOrderId: newOrder.id,
        keyId: rzp.keyId,
      });
    } catch (rzpErr) {
      await supabase.from("orders").delete().eq("id", newOrder.id);
      throw new Error(
        rzpErr?.error?.description ||
          rzpErr?.message ||
          "Unable to initialize Razorpay order."
      );
    }
  } catch (error) {
    console.error("Razorpay order creation error:", error?.message || error);
    res.json({ success: false, message: error.message });
  }
};

// Verify Razorpay payment via HMAC-SHA256 signature + Razorpay API check
const verifyRazorpay = async (req, res) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.json({
        success: false,
        message: "Razorpay is not configured on the server.",
      });
    }

    const supabase = assertSupabase();
    const {
      userId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      dbOrderId,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing Razorpay verification parameters.",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", rzp.keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuf = Buffer.from(String(razorpay_signature), "hex");
    const expectedBuf = Buffer.from(expectedSignature, "hex");
    if (
      sigBuf.length === 0 ||
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid Razorpay payment signature.",
      });
    }

    const [rzpOrder, rzpPayment] = await Promise.all([
      rzp.instance.orders.fetch(razorpay_order_id),
      rzp.instance.payments.fetch(razorpay_payment_id),
    ]);

    const paidStatus =
      rzpPayment?.status === "captured" ||
      rzpPayment?.status === "authorized" ||
      rzpOrder?.status === "paid";

    if (!paidStatus) {
      return res.json({
        success: false,
        message: `Payment not completed (status: ${rzpPayment?.status || "unknown"}).`,
      });
    }

    const targetOrderId = rzpOrder?.receipt || dbOrderId;
    if (!targetOrderId) {
      return res.json({ success: false, message: "Order reference not found." });
    }

    const { data: existingOrder, error: fetchErr } = await supabase
      .from("orders")
      .select("*")
      .eq("id", targetOrderId)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!existingOrder || existingOrder.user_id !== userId) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    const methodMap = {
      upi: "Razorpay (UPI)",
      card: "Razorpay (Card)",
      netbanking: "Razorpay (Netbanking)",
      wallet: "Razorpay (Wallet)",
      emi: "Razorpay (EMI)",
    };
    const paymentLabel =
      methodMap[String(rzpPayment?.method || "").toLowerCase()] || "Razorpay";

    if (!existingOrder.payment) {
      const { error: updateErr } = await supabase
        .from("orders")
        .update({
          payment: true,
          payment_method: paymentLabel,
        })
        .eq("id", targetOrderId);
      if (updateErr) throw updateErr;

      const [stockChanged, cartResult] = await Promise.all([
        adjustProductStock(supabase, existingOrder.items, -1),
        supabase.from("users").update({ cart_data: {} }).eq("id", userId),
      ]);
      if (cartResult.error) throw cartResult.error;

      emitStoreEvent("orders_changed", { action: "verifyRazorpay", id: targetOrderId });
      if (stockChanged) emitStoreEvent("products_changed", { action: "stock" });

      const customerName =
        `${existingOrder.address?.firstName || ""} ${
          existingOrder.address?.lastName || ""
        }`.trim() || "Customer";
      await pushAdminNotification(supabase, {
        type: "new_order",
        orderId: targetOrderId,
        title: `New Paid Order #${String(targetOrderId).slice(-6).toUpperCase()}`,
        message: `${customerName} completed ${paymentLabel} payment of ₹${Number(
          existingOrder.amount || 0
        ).toLocaleString()}.`,
        meta: {
          amount: Number(existingOrder.amount || 0),
          paymentMethod: paymentLabel,
          razorpayPaymentId: razorpay_payment_id,
        },
      });
    }

    return res.json({
      success: true,
      message: "Payment verified successfully",
      paymentMethod: paymentLabel,
    });
  } catch (error) {
    console.error("Verify Razorpay error:", error?.message || error);
    res.json({ success: false, message: error.message });
  }
};

// Cancel unpaid draft order if user closes Razorpay modal without paying
const cancelPendingRazorpay = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { userId, dbOrderId } = req.body;
    if (!dbOrderId) return res.json({ success: true });

    await supabase
      .from("orders")
      .delete()
      .eq("id", dbOrderId)
      .eq("user_id", userId)
      .eq("payment", false);

    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// All orders data for admin panel
const allOrders = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("date", { ascending: false });

    if (error) throw error;
    res.json({ success: true, orders: (data || []).map(mapOrderRow) });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// user order data for frontend
const userOrders = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { userId } = req.body;
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: true });

    if (error) throw error;
    res.json({ success: true, orders: (data || []).map(mapOrderRow) });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// update order status from admin panel
const updateStatus = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { orderId, status } = req.body;

    const { data: existing, error: fetchErr } = await supabase
      .from("orders")
      .select("status, return_status, items")
      .eq("id", orderId)
      .maybeSingle();
    if (fetchErr) throw fetchErr;

    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", orderId);
    if (error) throw error;

    let stockChanged = false;
    const wasRestocked =
      existing?.status === "cancelled" ||
      existing?.status === "returned" ||
      existing?.return_status === "completed";
    if (!wasRestocked && (status === "cancelled" || status === "returned")) {
      stockChanged = await adjustProductStock(supabase, existing?.items, 1);
    }

    emitStoreEvent("orders_changed", { action: "status", id: orderId, status });
    if (stockChanged) emitStoreEvent("products_changed", { action: "restock" });

    res.json({ success: true, message: "status updated" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Request return for an order item (7-day policy)
const requestReturn = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { orderId, reason, userId } = req.body;

    const { data: order, error: fetchErr } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!order) {
      return res.json({ success: false, message: "Order not found" });
    }

    if (order.user_id !== userId) {
      return res.json({ success: false, message: "Unauthorized access" });
    }

    if ((order.return_status || "none") !== "none") {
      return res.json({
        success: false,
        message: "Return already requested for this order",
      });
    }

    const orderDate = new Date(Number(order.date));
    const currentDate = new Date();
    const daysDifference = Math.floor(
      (currentDate - orderDate) / (1000 * 60 * 60 * 24)
    );

    if (daysDifference > 7) {
      return res.json({
        success: false,
        message: `Return request cannot be processed. Order is ${daysDifference} days old. Return policy is 7 days.`,
      });
    }

    const { error: updateErr } = await supabase
      .from("orders")
      .update({
        return_status: "requested",
        return_request_date: Date.now(),
        return_reason: reason || "No reason provided",
      })
      .eq("id", orderId);

    if (updateErr) throw updateErr;
    emitStoreEvent("orders_changed", { action: "returnRequest", id: orderId });

    const customerName =
      `${order.address?.firstName || ""} ${order.address?.lastName || ""}`.trim() ||
      "Customer";
    await pushAdminNotification(supabase, {
      type: "return_requested",
      orderId,
      title: `Return Requested • #${String(orderId).slice(-6).toUpperCase()}`,
      message: `${customerName} requested a return. Reason: ${reason || "No reason provided"}`,
      meta: { reason: reason || "No reason provided" },
    });

    res.json({
      success: true,
      message: "Return request submitted successfully",
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Update return status (admin function)
const updateReturnStatus = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { orderId, returnStatus } = req.body;

    if (
      !["requested", "approved", "rejected", "completed"].includes(returnStatus)
    ) {
      return res.json({ success: false, message: "Invalid return status" });
    }

    const { data: existing, error: fetchErr } = await supabase
      .from("orders")
      .select("status, return_status, items")
      .eq("id", orderId)
      .maybeSingle();
    if (fetchErr) throw fetchErr;

    const updateData = { return_status: returnStatus };
    if (returnStatus === "completed") {
      updateData.status = "returned";
    }

    const { error } = await supabase
      .from("orders")
      .update(updateData)
      .eq("id", orderId);
    if (error) throw error;

    let stockChanged = false;
    const alreadyRestocked =
      existing?.status === "returned" ||
      existing?.status === "cancelled" ||
      existing?.return_status === "completed";

    if (returnStatus === "completed" && !alreadyRestocked) {
      stockChanged = await adjustProductStock(supabase, existing?.items, 1);
    }

    emitStoreEvent("orders_changed", {
      action: "returnStatus",
      id: orderId,
      returnStatus,
    });
    if (stockChanged) emitStoreEvent("products_changed", { action: "restock" });

    res.json({ success: true, message: "Return status updated" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Cancel order directly (before delivery)
const cancelOrder = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { orderId, reason, userId } = req.body;

    const { data: order, error: fetchErr } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!order) {
      return res.json({ success: false, message: "Order not found" });
    }

    if (order.user_id !== userId) {
      return res.json({ success: false, message: "Unauthorized access" });
    }

    if (order.status === "delivered") {
      return res.json({
        success: false,
        message: "Cannot cancel delivered orders. Please use return instead.",
      });
    }

    if (order.status === "cancelled") {
      return res.json({
        success: false,
        message: "Order is already cancelled",
      });
    }

    const { error: updateErr } = await supabase
      .from("orders")
      .update({
        status: "cancelled",
        cancel_request_date: Date.now(),
        cancel_reason: reason || "No reason provided",
      })
      .eq("id", orderId);

    if (updateErr) throw updateErr;

    const stockChanged = await adjustProductStock(supabase, order.items, 1);
    emitStoreEvent("orders_changed", { action: "cancel", id: orderId });
    if (stockChanged) emitStoreEvent("products_changed", { action: "restock" });

    const customerName =
      `${order.address?.firstName || ""} ${order.address?.lastName || ""}`.trim() ||
      "Customer";
    await pushAdminNotification(supabase, {
      type: "order_cancelled",
      orderId,
      title: `Order Cancelled • #${String(orderId).slice(-6).toUpperCase()}`,
      message: `${customerName} cancelled the order. Reason: ${reason || "No reason provided"}`,
      meta: { reason: reason || "No reason provided" },
    });

    res.json({ success: true, message: "Order cancelled successfully" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export {
  getPaymentConfig,
  placeOrder,
  placeOrderRazorpay,
  verifyRazorpay,
  cancelPendingRazorpay,
  allOrders,
  userOrders,
  updateStatus,
  requestReturn,
  updateReturnStatus,
  cancelOrder,
};
