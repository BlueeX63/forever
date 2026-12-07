import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Tag, Trash2, CreditCard, Eye, EyeOff } from "lucide-react";
import { backendUrl, currency } from "../App";
import { useLiveSync } from "../hooks/useLiveSync";

const PaymentsCoupons = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [newCoupon, setNewCoupon] = useState({
    code: "",
    discountPercent: 10,
    minOrder: 100,
    description: "",
    isPublic: true,
  });

  const loadData = useCallback(async () => {
    if (!token) return;
    try {
      const [oRes, cRes] = await Promise.all([
        axios.post(`${backendUrl}/api/order/list`, {}, { headers: { token } }),
        axios.get(`${backendUrl}/api/store/coupons`, { headers: { token } }),
      ]);
      if (oRes.data.success) setOrders(oRes.data.orders || []);
      if (cRes.data.success) setCoupons(cRes.data.coupons || []);
    } catch (err) {
      toast.error(err.message);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useLiveSync(
    {
      orders_changed: loadData,
      coupons_changed: loadData,
    },
    loadData
  );

  const paymentSummary = useMemo(() => {
    let settled = 0;
    let codPending = 0;
    orders.forEach((o) => {
      if (o.status === "cancelled" || o.status === "returned") return;
      if (o.payment) settled += Number(o.amount || 0);
      else codPending += Number(o.amount || 0);
    });
    return { settled, codPending };
  }, [orders]);

  const createCouponHandler = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        `${backendUrl}/api/store/coupon/create`,
        newCoupon,
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        setNewCoupon({
          code: "",
          discountPercent: 10,
          minOrder: 100,
          description: "",
          isPublic: true,
        });
        loadData();
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleCouponHandler = async (id, active) => {
    await axios.post(
      `${backendUrl}/api/store/coupon/toggle`,
      { id, active: !active },
      { headers: { token } }
    );
    loadData();
  };

  const toggleVisibilityHandler = async (code, isPublic) => {
    const res = await axios.post(
      `${backendUrl}/api/store/coupon/visibility`,
      { code, isPublic: !isPublic },
      { headers: { token } }
    );
    if (res.data.success) toast.success(res.data.message);
    loadData();
  };

  const deleteCouponHandler = async (id) => {
    await axios.post(
      `${backendUrl}/api/store/coupon/delete`,
      { id },
      { headers: { token } }
    );
    toast.success("Coupon deleted");
    loadData();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#C8B394] pb-4">
        <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#896447]">
          Payments & Discounts
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#211A15] mt-1">
          Payments & <span className="italic text-[#694630]">Coupons</span>
        </h1>
      </div>

      {/* Payment Ledger Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-[#E9DDC7] border border-[#896447] carved-frame p-6 flex items-center justify-between">
          <div>
            <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#694630]">
              Online Payments Received
            </p>
            <p className="font-editorial text-3xl font-semibold text-[#211A15] mt-1 tabular-nums">
              {currency}
              {paymentSummary.settled.toLocaleString()}
            </p>
          </div>
          <CreditCard className="w-7 h-7 text-[#AD8A50]" />
        </div>

        <div className="bg-[#E9DDC7] border border-[#896447] carved-frame p-6 flex items-center justify-between">
          <div>
            <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#694630]">
              Cash on Delivery Pending
            </p>
            <p className="font-editorial text-3xl font-semibold text-[#211A15] mt-1 tabular-nums">
              {currency}
              {paymentSummary.codPending.toLocaleString()}
            </p>
          </div>
          <CreditCard className="w-7 h-7 text-[#694630]" />
        </div>
      </div>

      {/* Coupons Management */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={createCouponHandler}
          className="lg:col-span-5 bg-[#E9DDC7]/60 border border-[#896447] carved-frame p-4 sm:p-6 space-y-4"
        >
          <h2 className="font-editorial text-2xl text-[#211A15] flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#AD8A50]" />
            Create Coupon Code
          </h2>

          <input
            type="text"
            required
            value={newCoupon.code}
            onChange={(e) =>
              setNewCoupon((p) => ({
                ...p,
                code: e.target.value.toUpperCase(),
              }))
            }
            placeholder="Code (e.g. ROYAL15)"
            className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-xs uppercase tracking-widest"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-crest uppercase text-[#694630] mb-1">
                Discount %
              </label>
              <input
                type="number"
                min="1"
                max="90"
                required
                value={newCoupon.discountPercent}
                onChange={(e) =>
                  setNewCoupon((p) => ({
                    ...p,
                    discountPercent: Number(e.target.value),
                  }))
                }
                className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-crest uppercase text-[#694630] mb-1">
                Min Order ({currency})
              </label>
              <input
                type="number"
                min="0"
                value={newCoupon.minOrder}
                onChange={(e) =>
                  setNewCoupon((p) => ({
                    ...p,
                    minOrder: Number(e.target.value),
                  }))
                }
                className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <input
            type="text"
            value={newCoupon.description}
            onChange={(e) =>
              setNewCoupon((p) => ({ ...p, description: e.target.value }))
            }
            placeholder="Description (optional)"
            className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-xs"
          />

          {/* Public vs Private Choice */}
          <div className="border border-[#C8B394] bg-[#F5F0E5] p-3.5 space-y-2">
            <p className="font-crest text-[10px] tracking-[0.16em] uppercase text-[#4A2E22]">
              Website Display Preference
            </p>
            <label className="flex items-start gap-2.5 text-xs text-[#211A15] cursor-pointer">
              <input
                type="radio"
                name="couponVisibility"
                checked={newCoupon.isPublic === true}
                onChange={() =>
                  setNewCoupon((p) => ({ ...p, isPublic: true }))
                }
                className="mt-0.5 accent-[#38251B]"
              />
              <span>
                <strong>Display on Website</strong> — Shown in Cart & Checkout
                so any customer can click and apply it.
              </span>
            </label>
            <label className="flex items-start gap-2.5 text-xs text-[#211A15] cursor-pointer">
              <input
                type="radio"
                name="couponVisibility"
                checked={newCoupon.isPublic === false}
                onChange={() =>
                  setNewCoupon((p) => ({ ...p, isPublic: false }))
                }
                className="mt-0.5 accent-[#38251B]"
              />
              <span>
                <strong>Keep Private</strong> — Hidden from website, but works
                whenever someone enters the code at checkout.
              </span>
            </label>
          </div>

          <button
            type="submit"
            className="btn-wooden wood-grain-walnut px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
          >
            Create Coupon
          </button>
        </form>

        <div className="lg:col-span-7 bg-[#F5F0E5] border border-[#C8B394] p-6 space-y-3">
          <h2 className="font-editorial text-2xl text-[#211A15] border-b border-[#C8B394] pb-2">
            All Coupons ({coupons.length})
          </h2>
          {coupons.length === 0 ? (
            <p className="text-sm text-[#694630] py-4">
              No coupon codes created yet.
            </p>
          ) : (
            coupons.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 border border-[#C8B394] bg-[#E9DDC7]/40 p-3.5 text-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-crest text-sm tracking-[0.18em] text-[#38251B] font-semibold">
                      {c.code} — {c.discount_percent}% OFF
                    </p>
                    <span
                      className={`px-2 py-0.5 text-[9px] font-crest uppercase border ${
                        c.isPublic
                          ? "bg-[#38251B] text-[#E9DDC7] border-[#AD8A50]"
                          : "bg-[#F5F0E5] text-[#694630] border-[#C8B394]"
                      }`}
                    >
                      {c.isPublic ? "Public on Site" : "Private Code"}
                    </span>
                  </div>
                  <p className="text-[#694630] mt-0.5">
                    Min order: {currency}
                    {c.min_order} {c.description ? `• ${c.description}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleVisibilityHandler(c.code, c.isPublic)}
                    title={
                      c.isPublic
                        ? "Click to make private"
                        : "Click to show on website"
                    }
                    className="px-2.5 py-1 border border-[#896447] bg-[#F5F0E5] text-[10px] font-crest uppercase inline-flex items-center gap-1 cursor-pointer hover:bg-[#E9DDC7]"
                  >
                    {c.isPublic ? (
                      <>
                        <Eye className="w-3 h-3 text-[#38251B]" />
                        <span>Public</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3 h-3 text-[#694630]" />
                        <span>Private</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCouponHandler(c.id, c.active)}
                    className={`px-3 py-1 border text-[10px] font-crest uppercase cursor-pointer ${
                      c.active
                        ? "bg-[#38251B] text-[#E9DDC7] border-[#AD8A50]"
                        : "bg-[#F5F0E5] text-[#694630] border-[#C8B394]"
                    }`}
                  >
                    {c.active ? "Active" : "Paused"}
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteCouponHandler(c.id)}
                    aria-label="Delete coupon"
                    className="p-1.5 text-[#7A2E26] border border-[#C8B394] cursor-pointer hover:bg-[#E9DDC7]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentsCoupons;
