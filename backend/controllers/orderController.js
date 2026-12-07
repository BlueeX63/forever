import Stripe from "stripe";
import Razorpay from "razorpay";
import { assertSupabase } from "../config/supabase.js";
import { mapOrderRow } from "../utils/mappers.js";
import { emitStoreEvent } from "../utils/events.js";
import { pushAdminNotification } from "../utils/notifications.js";

// global variables
const currency = "inr";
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

// Gateway initialized (Stripe & Razorpay optional in local/dev setups)
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY) : null;

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
const razorpayInstance =
  RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: RAZORPAY_KEY_ID,
        key_secret: RAZORPAY_KEY_SECRET,
      })
    : null;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
    const { userId, items, amount, address, couponCode, discountAmount } =
      req.body;

    const { data: newOrder, error: insertErr } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        items,
        amount: Number(amount),
        address,
        status: "Order Placed",
        payment_method: "cod",
        payment: false,
        date: Date.now(),
        coupon_code: couponCode || null,
        discount_amount: Number(discountAmount || 0),
      })
      .select("*")
      .single();

    if (insertErr) throw insertErr;

    const [stockChanged, cartResult] = await Promise.all([
      adjustProductStock(supabase, items, -1),
      supabase.from("users").update({ cart_data: {} }).eq("id", userId),
    ]);

    if (cartResult.error) throw cartResult.error;

    emitStoreEvent("orders_changed", { action: "place", id: newOrder.id });
    if (stockChanged) emitStoreEvent("products_changed", { action: "stock" });

    const customerName = `${address?.firstName || ""} ${address?.lastName || ""}`.trim() || "Customer";
    await pushAdminNotification(supabase, {
      type: "new_order",
      orderId: newOrder.id,
      title: `New Order #${String(newOrder.id).slice(-6).toUpperCase()}`,
      message: `${customerName} placed a COD order of ₹${Number(amount).toLocaleString()} (${items?.length || 0} item${items?.length === 1 ? "" : "s"}).`,
      meta: { amount: Number(amount), paymentMethod: "cod" },
    });

    res.json({
      success: true,
      message: "order Placed",
      order: mapOrderRow(newOrder),
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// place order using stripe
const placeOrderStripe = async (req, res) => {
  try {
    if (!stripe) {
      return res.json({
        success: false,
        message:
          "Stripe is not configured on the server. Please set STRIPE_SECRET_KEY in backend/.env and restart the backend.",
      });
    }

    const supabase = assertSupabase();
    const { userId, items, amount, address, couponCode, discountAmount } =
      req.body;
    const { origin } = req.headers;

    const { data: newOrder, error: insertErr } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        items,
        amount: Number(amount),
        address,
        status: "Order Placed",
        payment_method: "Stripe",
        payment: false,
        date: Date.now(),
        coupon_code: couponCode || null,
        discount_amount: Number(discountAmount || 0),
      })
      .select("*")
      .single();

    if (insertErr) throw insertErr;

    const { shippingFee, freeShippingThreshold } = await getShippingConfig(supabase);
    const itemsSubtotal = (items || []).reduce(
      (sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 1),
      0
    );
    const appliedDelivery =
      itemsSubtotal >= freeShippingThreshold ? 0 : shippingFee;

    const line_items = items.map((item) => ({
      price_data: {
        currency,
        product_data: {
          name: item.name,
        },
        unit_amount: Math.round(Number(item.price) * 100),
      },
      quantity: item.quantity,
    }));

    if (appliedDelivery > 0) {
      line_items.push({
        price_data: {
          currency,
          product_data: {
            name: "Delivery Charges",
          },
          unit_amount: Math.round(appliedDelivery * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      success_url: `${origin}/verify?success=true&orderId=${newOrder.id}`,
      cancel_url: `${origin}/verify?success=false&orderId=${newOrder.id}`,
      line_items,
      mode: "payment",
    });

    res.json({ success: true, session_url: session.url });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Verify Stripe payment on callback
const verifyStripe = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { orderId, success, userId } = req.body;

    if (success === "true" || success === true) {
      const { data: orderData, error: orderErr } = await supabase
        .from("orders")
        .update({ payment: true })
        .eq("id", orderId)
        .select("items, amount, address")
        .single();
      if (orderErr) throw orderErr;

      const [stockChanged, cartResult] = await Promise.all([
        adjustProductStock(supabase, orderData?.items, -1),
        supabase.from("users").update({ cart_data: {} }).eq("id", userId),
      ]);
      if (cartResult.error) throw cartResult.error;

      emitStoreEvent("orders_changed", { action: "verifyStripe", id: orderId });
      if (stockChanged) emitStoreEvent("products_changed", { action: "stock" });

      const customerName =
        `${orderData?.address?.firstName || ""} ${orderData?.address?.lastName || ""}`.trim() ||
        "Customer";
      await pushAdminNotification(supabase, {
        type: "new_order",
        orderId,
        title: `New Paid Order #${String(orderId).slice(-6).toUpperCase()}`,
        message: `${customerName} completed Stripe payment of ₹${Number(orderData?.amount || 0).toLocaleString()}.`,
        meta: { amount: Number(orderData?.amount || 0), paymentMethod: "Stripe" },
      });

      res.json({ success: true, message: "Payment verified" });
    } else {
      await supabase.from("orders").delete().eq("id", orderId);
      emitStoreEvent("orders_changed", { action: "stripeCancelled", id: orderId });
      res.json({ success: false, message: "Payment cancelled" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// place order using razorpay
const placeOrderRazorpay = async (req, res) => {
  try {
    if (!razorpayInstance) {
      return res.json({
        success: false,
        message:
          "Razorpay is not configured on the server. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.",
      });
    }

    const supabase = assertSupabase();
    const { userId, items, amount, address, couponCode, discountAmount } =
      req.body;

    const { data: newOrder, error: insertErr } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        items,
        amount: Number(amount),
        address,
        status: "Order Placed",
        payment_method: "Razorpay",
        payment: false,
        date: Date.now(),
        coupon_code: couponCode || null,
        discount_amount: Number(discountAmount || 0),
      })
      .select("*")
      .single();

    if (insertErr) throw insertErr;

    const options = {
      amount: Math.round(Number(amount) * 100),
      currency: currency.toUpperCase(),
      receipt: newOrder.id,
    };

    const rzpOrder = await razorpayInstance.orders.create(options);
    res.json({ success: true, order: rzpOrder, keyId: RAZORPAY_KEY_ID });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Verify Razorpay payment
const verifyRazorpay = async (req, res) => {
  try {
    if (!razorpayInstance) {
      return res.json({
        success: false,
        message: "Razorpay is not configured on the server.",
      });
    }
    const supabase = assertSupabase();
    const { userId, razorpay_order_id } = req.body;
    const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id);
    if (orderInfo.status === "paid") {
      await supabase
        .from("orders")
        .update({ payment: true })
        .eq("id", orderInfo.receipt);
      await supabase
        .from("users")
        .update({ cart_data: {} })
        .eq("id", userId);
      return res.json({ success: true, message: "Payment Successful" });
    }
    res.json({ success: false, message: "Payment Failed" });
  } catch (error) {
    console.log(error);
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
  placeOrder,
  placeOrderStripe,
  verifyStripe,
  placeOrderRazorpay,
  verifyRazorpay,
  allOrders,
  userOrders,
  updateStatus,
  requestReturn,
  updateReturnStatus,
  cancelOrder,
};
