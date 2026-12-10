import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  ShieldCheck,
  Tag,
  MapPin,
  QrCode,
  CreditCard,
  Landmark,
  Wallet,
  Banknote,
  Sparkles,
} from "lucide-react";
import { shopContext } from "../context/ShopContext";
import CartTotal from "../components/CartTotal";
import WoodenButton from "../components/ui/WoodenButton";
import { RoyalPageHeader } from "../components/ui/DivineCrest";

const loadRazorpayCheckout = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.getElementById("razorpay-checkout-sdk");
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), {
        once: true,
      });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-checkout-sdk";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const buildRazorpayConfig = (selectedMethod) => {
  if (selectedMethod === "upi") {
    return {
      display: {
        blocks: {
          upi_qr: {
            name: "Scan UPI QR Code or Pay via UPI App",
            instruments: [{ method: "upi", flows: ["qr", "collect", "intent"] }],
          },
        },
        sequence: ["block.upi_qr"],
        preferences: { show_default_blocks: true },
      },
    };
  }
  if (selectedMethod === "card") {
    return {
      display: {
        blocks: {
          cards: {
            name: "Credit & Debit Cards",
            instruments: [{ method: "card" }],
          },
        },
        sequence: ["block.cards"],
        preferences: { show_default_blocks: true },
      },
    };
  }
  if (selectedMethod === "netbanking") {
    return {
      display: {
        blocks: {
          nb: {
            name: "Net Banking (All Indian Banks)",
            instruments: [{ method: "netbanking" }],
          },
        },
        sequence: ["block.nb"],
        preferences: { show_default_blocks: true },
      },
    };
  }
  if (selectedMethod === "wallet") {
    return {
      display: {
        blocks: {
          wallets: {
            name: "Wallets & Pay Later",
            instruments: [{ method: "wallet" }],
          },
        },
        sequence: ["block.wallets"],
        preferences: { show_default_blocks: true },
      },
    };
  }
  return {
    display: {
      blocks: {
        upi_qr: {
          name: "UPI QR Code & UPI Apps",
          instruments: [{ method: "upi", flows: ["qr", "collect", "intent"] }],
        },
      },
      sequence: ["block.upi_qr"],
      preferences: { show_default_blocks: true },
    },
  };
};

const PlaceOrder = () => {
  const navigate = useNavigate();
  const {
    backend_url,
    token,
    cartItems,
    setCartItems,
    cartTotal,
    delivery_fee,
    products,
    userProfile,
    siteSettings,
    getProductPrice,
    publicCoupons,
    currency,
  } = useContext(shopContext);

  const [method, setMethod] = useState("cod");
  const [razorpayEnabled, setRazorpayEnabled] = useState(true);
  const [paymentConfigLoaded, setPaymentConfigLoaded] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadRazorpayCheckout();
    axios
      .get(`${backend_url}/api/order/payment-config`)
      .then((res) => {
        if (res.data?.success) {
          const enabled = Boolean(res.data.razorpayEnabled);
          setRazorpayEnabled(enabled);
          setMethod(enabled ? "upi" : "cod");
        }
      })
      .catch(() => {})
      .finally(() => setPaymentConfigLoaded(true));
  }, [backend_url]);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "India",
    phone: "",
  });

  useEffect(() => {
    if (userProfile) {
      const [first = "", ...rest] = (userProfile.name || "").split(" ");
      setFormData((prev) => ({
        ...prev,
        firstName: prev.firstName || first,
        lastName: prev.lastName || rest.join(" "),
        email: prev.email || userProfile.email || "",
        phone: prev.phone || userProfile.phone || "",
      }));
    }
  }, [userProfile]);

  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setFormData((data) => ({ ...data, [name]: value }));
  };

  const applySavedAddress = (addr) => {
    setFormData((prev) => ({
      ...prev,
      firstName: addr.firstName || prev.firstName,
      lastName: addr.lastName || prev.lastName,
      street: addr.street || "",
      city: addr.city || "",
      state: addr.state || "",
      zipcode: addr.zipcode || "",
      country: addr.country || "India",
      phone: addr.phone || prev.phone,
    }));
    toast.success("Saved sanctuary address populated");
  };

  const handleApplyCoupon = async (overrideCode) => {
    const codeToApply = String(overrideCode ?? couponInput).trim();
    if (!codeToApply) return;
    if (overrideCode) setCouponInput(codeToApply);
    try {
      const res = await axios.post(`${backend_url}/api/store/coupon/validate`, {
        code: codeToApply,
        subtotal: cartTotal(),
      });
      if (res.data.success) {
        setAppliedCoupon(res.data.coupon);
        setDiscountAmount(res.data.discountAmount);
        toast.success(res.data.message);
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error("Please sign in to complete your sanctuary acquisition");
      navigate("/login");
      return;
    }
    setSubmitting(true);
    try {
      const orderItems = [];
      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            const itemInfo = structuredClone(
              products.find((product) => product._id === items)
            );
            if (itemInfo) {
              itemInfo.size = item;
              itemInfo.quantity = cartItems[items][item];
              itemInfo.price = getProductPrice(itemInfo, item);
              orderItems.push(itemInfo);
            }
          }
        }
      }

      if (orderItems.length === 0) {
        toast.error("Your cart is empty");
        setSubmitting(false);
        return;
      }

      const subtotal = cartTotal();
      const threshold = Number(siteSettings?.freeShippingThreshold ?? 250);
      const effectiveShipping = subtotal >= threshold ? 0 : delivery_fee;
      const finalAmount = Math.max(
        0,
        subtotal + effectiveShipping - discountAmount
      );

      const orderData = {
        address: formData,
        items: orderItems,
        amount: finalAmount,
        couponCode: appliedCoupon?.code || null,
        discountAmount,
      };

      if (method === "cod") {
        const res = await axios.post(
          backend_url + "/api/order/place",
          orderData,
          { headers: { token } }
        );
        if (res.data.success) {
          setCartItems({});
          toast.success("Order placed with Royal Sanctuary Care");
          navigate("/orders");
        } else {
          toast.error(res.data.message);
        }
      } else {
        // All online methods (UPI QR, Cards, Netbanking, Wallets, All-in-One) use Razorpay
        const sdkLoaded = await loadRazorpayCheckout();
        if (!sdkLoaded || !window.Razorpay) {
          toast.error(
            "Unable to load Razorpay Checkout SDK. Please check your internet connection and try again."
          );
          setSubmitting(false);
          return;
        }

        const responseRzp = await axios.post(
          backend_url + "/api/order/razorpay",
          { ...orderData, preferredMethod: method },
          { headers: { token } }
        );

        if (!responseRzp.data.success) {
          toast.error(responseRzp.data.message || "Could not start payment");
          setSubmitting(false);
          return;
        }

        const { order: rzpOrder, dbOrderId, keyId } = responseRzp.data;
        const fullName =
          `${formData.firstName || ""} ${formData.lastName || ""}`.trim() ||
          "Customer";

        const rzpOptions = {
          key: keyId,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency || "INR",
          name: siteSettings?.brandName || "DivineKarts",
          description: `Order #${String(dbOrderId).slice(-6).toUpperCase()}`,
          order_id: rzpOrder.id,
          prefill: {
            name: fullName,
            email: formData.email,
            contact: formData.phone,
          },
          notes: {
            address: `${formData.street}, ${formData.city}, ${formData.state}`,
          },
          theme: {
            color: "#38251B",
            backdrop_color: "rgba(33, 26, 21, 0.72)",
          },
          config: buildRazorpayConfig(method),
          handler: async (paymentRes) => {
            try {
              const verifyRes = await axios.post(
                backend_url + "/api/order/verifyRazorpay",
                {
                  razorpay_order_id: paymentRes.razorpay_order_id,
                  razorpay_payment_id: paymentRes.razorpay_payment_id,
                  razorpay_signature: paymentRes.razorpay_signature,
                  dbOrderId,
                },
                { headers: { token } }
              );

              if (verifyRes.data.success) {
                setCartItems({});
                toast.success("Payment verified! Your order is confirmed.");
                navigate("/orders");
              } else {
                toast.error(
                  verifyRes.data.message || "Payment verification failed."
                );
              }
            } catch (err) {
              toast.error(
                err?.response?.data?.message ||
                  err.message ||
                  "Payment verification failed."
              );
            } finally {
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: async () => {
              try {
                await axios.post(
                  backend_url + "/api/order/cancelRazorpay",
                  { dbOrderId },
                  { headers: { token } }
                );
              } catch {
                // ignore cleanup errors
              }
              toast.info("Payment cancelled.");
              setSubmitting(false);
            },
          },
        };

        const rzp = new window.Razorpay(rzpOptions);
        rzp.on("payment.failed", (resp) => {
          toast.error(
            resp?.error?.description ||
              "Payment could not be completed. Please try again."
          );
          setSubmitting(false);
        });
        rzp.open();
        return;
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const savedAddresses = userProfile?.addresses || [];

  return (
    <div className="bg-[#F5F0E5] min-h-[80vh]">
      <RoyalPageHeader
        eyebrow="Checkout"
        title="Delivery &"
        highlight="Payment"
        subtitle="Enter your shipping address, apply a coupon code if you have one, and choose your payment method."
      />

      <form
        onSubmit={submitHandler}
        className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
      >
        {/* Delivery Form */}
        <div className="lg:col-span-7 space-y-6">
          {savedAddresses.length > 0 && (
            <div className="border border-[#C8B394] bg-[#E9DDC7] p-5">
              <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#694630] mb-3 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#AD8A50]" />
                Saved Addresses
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className="text-left p-3 bg-[#F5F0E5] border border-[#C8B394] hover:border-[#38251B] cursor-pointer text-xs"
                  >
                    <p className="font-semibold text-[#211A15]">
                      {addr.label || `Residence ${idx + 1}`}
                    </p>
                    <p className="text-[#694630] mt-0.5 truncate">
                      {addr.street}, {addr.city}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="border border-[#C8B394] bg-[#F5F0E5] carved-frame p-6 sm:p-8 space-y-4">
            <h2 className="font-editorial text-2xl font-medium text-[#211A15] border-b border-[#C8B394] pb-3">
              Delivery Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                onChange={onChangeHandler}
                name="firstName"
                value={formData.firstName}
                className="bg-[#E9DDC7]/50 border border-[#896447] py-2.5 px-3.5 text-sm text-[#211A15] outline-none focus:border-[#38251B]"
                type="text"
                placeholder="First Name"
                required
              />
              <input
                onChange={onChangeHandler}
                name="lastName"
                value={formData.lastName}
                className="bg-[#E9DDC7]/50 border border-[#896447] py-2.5 px-3.5 text-sm text-[#211A15] outline-none focus:border-[#38251B]"
                type="text"
                placeholder="Last Name"
                required
              />
            </div>

            <input
              onChange={onChangeHandler}
              name="email"
              value={formData.email}
              className="w-full bg-[#E9DDC7]/50 border border-[#896447] py-2.5 px-3.5 text-sm text-[#211A15] outline-none focus:border-[#38251B]"
              type="email"
              placeholder="Email Address"
              required
            />

            <input
              onChange={onChangeHandler}
              name="street"
              value={formData.street}
              className="w-full bg-[#E9DDC7]/50 border border-[#896447] py-2.5 px-3.5 text-sm text-[#211A15] outline-none focus:border-[#38251B]"
              type="text"
              placeholder="Street / Haveli / Residence"
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                onChange={onChangeHandler}
                name="city"
                value={formData.city}
                className="bg-[#E9DDC7]/50 border border-[#896447] py-2.5 px-3.5 text-sm text-[#211A15] outline-none focus:border-[#38251B]"
                type="text"
                placeholder="City"
                required
              />
              <input
                onChange={onChangeHandler}
                name="state"
                value={formData.state}
                className="bg-[#E9DDC7]/50 border border-[#896447] py-2.5 px-3.5 text-sm text-[#211A15] outline-none focus:border-[#38251B]"
                type="text"
                placeholder="State / Province"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                onChange={onChangeHandler}
                name="country"
                value={formData.country}
                className="bg-[#E9DDC7]/50 border border-[#896447] py-2.5 px-3.5 text-sm text-[#211A15] outline-none focus:border-[#38251B]"
                type="text"
                placeholder="Country"
                required
              />
              <input
                onChange={onChangeHandler}
                name="zipcode"
                value={formData.zipcode}
                className="bg-[#E9DDC7]/50 border border-[#896447] py-2.5 px-3.5 text-sm text-[#211A15] outline-none focus:border-[#38251B]"
                type="text"
                placeholder="Postal / Zip Code"
                required
              />
            </div>

            <input
              onChange={onChangeHandler}
              name="phone"
              value={formData.phone}
              className="w-full bg-[#E9DDC7]/50 border border-[#896447] py-2.5 px-3.5 text-sm text-[#211A15] outline-none focus:border-[#38251B]"
              type="tel"
              placeholder="Contact Phone Number"
              required
            />
          </div>
        </div>

        {/* Summary & Payment Column */}
        <div className="lg:col-span-5 space-y-6">
          <CartTotal
            discountAmount={discountAmount}
            couponCode={appliedCoupon?.code || ""}
          />

          {/* Coupon Code */}
          <div className="border border-[#C8B394] bg-[#F5F0E5] p-5 space-y-3">
            <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#694630] flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#AD8A50]" />
              Coupon Code
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Enter code (e.g. ROYAL10)"
                className="flex-1 bg-[#E9DDC7]/60 border border-[#896447] px-3 py-2 text-xs uppercase tracking-[0.14em] outline-none"
              />
              <WoodenButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleApplyCoupon()}
              >
                Apply
              </WoodenButton>
            </div>

            {Array.isArray(publicCoupons) && publicCoupons.length > 0 && (
              <div className="pt-2 border-t border-[#E9DDC7] space-y-2">
                <p className="text-[10px] font-crest uppercase tracking-[0.18em] text-[#896447]">
                  Available Offers
                </p>
                <div className="flex flex-wrap gap-2">
                  {publicCoupons.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleApplyCoupon(c.code)}
                      className="text-left px-3 py-1.5 bg-[#E9DDC7] border border-[#896447] hover:border-[#38251B] cursor-pointer text-[11px]"
                    >
                      <span className="font-crest font-semibold text-[#38251B]">
                        {c.code}
                      </span>{" "}
                      <span className="text-[#694630]">
                        • {c.discount_percent}% off
                        {Number(c.min_order) > 0
                          ? ` (min ${currency}${c.min_order})`
                          : ""}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="border border-[#C8B394] bg-[#F5F0E5] p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h3 className="font-editorial text-2xl font-medium text-[#211A15]">
                Payment Method
              </h3>
              <span className="font-crest text-[9px] tracking-[0.16em] uppercase text-[#694630] bg-[#E9DDC7] border border-[#C8B394] px-2 py-0.5">
                Secured by Razorpay
              </span>
            </div>

            {[
              {
                id: "upi",
                title: "UPI (QR Code / GPay / PhonePe / Paytm)",
                desc: "Scan live UPI QR code or pay via any UPI app",
                badges: ["UPI QR Code", "GPay", "PhonePe", "Paytm"],
                icon: QrCode,
                online: true,
              },
              {
                id: "card",
                title: "Credit & Debit Cards",
                desc: "Visa, Mastercard, RuPay, American Express",
                badges: ["Credit Card", "Debit Card"],
                icon: CreditCard,
                online: true,
              },
              {
                id: "netbanking",
                title: "Net Banking",
                desc: "All major Indian banks (SBI, HDFC, ICICI, Axis & more)",
                icon: Landmark,
                online: true,
              },
              {
                id: "wallet",
                title: "Wallets & Pay Later",
                desc: "Paytm Wallet, Amazon Pay, Mobikwik & more",
                icon: Wallet,
                online: true,
              },
              {
                id: "razorpay",
                title: "All Online Methods (Razorpay)",
                desc: "Choose UPI QR, Cards, Net Banking, or Wallets in checkout",
                icon: Sparkles,
                online: true,
              },
              {
                id: "cod",
                title: "Cash on Delivery (COD)",
                desc: "Pay in cash when your order arrives at your doorstep",
                icon: Banknote,
                online: false,
              },
            ].map((opt) => {
              const Icon = opt.icon;
              const selected = method === opt.id;
              const unavailable =
                paymentConfigLoaded && opt.online && !razorpayEnabled;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={unavailable}
                  onClick={() => {
                    if (unavailable) return;
                    setMethod(opt.id);
                  }}
                  className={`w-full text-left p-3.5 border flex items-start gap-3 transition-colors ${
                    unavailable
                      ? "bg-[#E9DDC7]/30 text-[#896447] border-[#C8B394]/60 opacity-65 cursor-not-allowed"
                      : selected
                      ? "bg-[#38251B] text-[#F5F0E5] border-[#AD8A50] cursor-pointer"
                      : "bg-[#E9DDC7]/50 text-[#211A15] border-[#C8B394] hover:border-[#694630] cursor-pointer"
                  }`}
                >
                  <span
                    className={`mt-1 w-3.5 h-3.5 border shrink-0 flex items-center justify-center ${
                      selected ? "border-[#AD8A50]" : "border-[#694630]"
                    }`}
                  >
                    {selected && <span className="w-2 h-2 bg-[#AD8A50]" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.13em]">
                        {opt.title}
                      </p>
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          selected ? "text-[#AD8A50]" : "text-[#694630]"
                        }`}
                      />
                    </div>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        selected ? "text-[#C8B394]" : "text-[#694630]"
                      }`}
                    >
                      {unavailable
                        ? "Online payment gateway pending activation — please use Cash on Delivery."
                        : opt.desc}
                    </p>
                    {Array.isArray(opt.badges) && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {opt.badges.map((b) => (
                          <span
                            key={b}
                            className={`px-2 py-0.5 text-[9px] font-crest uppercase tracking-[0.12em] border ${
                              selected
                                ? "bg-[#211A15] text-[#AD8A50] border-[#AD8A50]/60"
                                : "bg-[#F5F0E5] text-[#4A2E22] border-[#C8B394]"
                            }`}
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}

            <div className="pt-6">
              <WoodenButton
                type="submit"
                variant="primary"
                size="lg"
                hanging
                withClasp={false}
                disabled={submitting}
                className="w-full"
              >
                <ShieldCheck className="w-4 h-4 text-[#AD8A50]" />
                <span>
                  {submitting
                    ? "Processing..."
                    : method === "cod"
                    ? "Place COD Order"
                    : "Pay Now Securely"}
                </span>
              </WoodenButton>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PlaceOrder;
