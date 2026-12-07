import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { ShieldCheck, Tag, MapPin } from "lucide-react";
import { shopContext } from "../context/ShopContext";
import CartTotal from "../components/CartTotal";
import WoodenButton from "../components/ui/WoodenButton";
import { RoyalPageHeader } from "../components/ui/DivineCrest";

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
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [submitting, setSubmitting] = useState(false);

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

      switch (method) {
        case "cod": {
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
          break;
        }
        case "stripe": {
          const responseStripe = await axios.post(
            backend_url + "/api/order/stripe",
            orderData,
            { headers: { token } }
          );
          if (responseStripe.data.success) {
            window.location.replace(responseStripe.data.session_url);
          } else {
            toast.error(responseStripe.data.message);
          }
          break;
        }
        case "razorPay": {
          const responseRzp = await axios.post(
            backend_url + "/api/order/razorpay",
            orderData,
            { headers: { token } }
          );
          if (responseRzp.data.success) {
            toast.info("Razorpay order created. Completing checkout...");
          } else {
            toast.error(responseRzp.data.message);
          }
          break;
        }
        default:
          break;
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
          <div className="border border-[#C8B394] bg-[#F5F0E5] p-6 space-y-3">
            <h3 className="font-editorial text-2xl font-medium text-[#211A15] mb-2">
              Payment Method
            </h3>

            {[
              {
                id: "cod",
                title: "Cash on Delivery",
                desc: "Pay in cash when your order arrives",
              },
              {
                id: "stripe",
                title: "Stripe Card Payment",
                desc: "Pay securely with credit or debit card",
              },
              {
                id: "razorPay",
                title: "Razorpay (UPI / Cards / Netbanking)",
                desc: "Fast Indian online payment",
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMethod(opt.id)}
                className={`w-full text-left p-3.5 border flex items-start gap-3 cursor-pointer transition-colors ${
                  method === opt.id
                    ? "bg-[#38251B] text-[#F5F0E5] border-[#AD8A50]"
                    : "bg-[#E9DDC7]/50 text-[#211A15] border-[#C8B394] hover:border-[#694630]"
                }`}
              >
                <span
                  className={`mt-1 w-3.5 h-3.5 border shrink-0 flex items-center justify-center ${
                    method === opt.id ? "border-[#AD8A50]" : "border-[#694630]"
                  }`}
                >
                  {method === opt.id && (
                    <span className="w-2 h-2 bg-[#AD8A50]" />
                  )}
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.15em]">
                    {opt.title}
                  </p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      method === opt.id ? "text-[#C8B394]" : "text-[#694630]"
                    }`}
                  >
                    {opt.desc}
                  </p>
                </div>
              </button>
            ))}

            <div className="pt-6">
              <WoodenButton
                type="submit"
                variant="primary"
                size="lg"
                hanging
                disabled={submitting}
                className="w-full"
              >
                <ShieldCheck className="w-4 h-4 text-[#AD8A50]" />
                <span>
                  {submitting ? "Placing Order..." : "Place Order"}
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
