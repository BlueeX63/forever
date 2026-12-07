import React, { useContext } from "react";
import { shopContext } from "../context/ShopContext";

const CartTotal = ({ discountAmount = 0, couponCode = "" }) => {
  const { currency, delivery_fee, cartTotal, siteSettings } =
    useContext(shopContext);
  const subtotal = cartTotal();
  const threshold = Number(siteSettings?.freeShippingThreshold ?? 250);
  const shipping =
    subtotal === 0 ? 0 : subtotal >= threshold ? 0 : delivery_fee;
  const total = Math.max(0, subtotal + shipping - discountAmount);

  return (
    <div className="w-full bg-[#E9DDC7] border border-[#694630] carved-frame p-6">
      <div className="border-b border-[#C8B394] pb-3 mb-4">
        <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#896447]">
          Price Breakdown
        </p>
        <h3 className="font-editorial text-2xl font-medium text-[#211A15] mt-0.5">
          Order Summary
        </h3>
      </div>

      <div className="flex flex-col gap-3 text-sm text-[#4A2E22]">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span className="font-semibold text-[#211A15] tabular-nums">
            {currency}
            {subtotal.toLocaleString()}.00
          </span>
        </div>

        <div className="flex justify-between">
          <span>
            Delivery Fee{" "}
            {threshold > 0 && (
              <span className="text-[11px] text-[#896447]">
                (Free above {currency}
                {threshold})
              </span>
            )}
          </span>
          <span className="font-semibold text-[#211A15] tabular-nums">
            {shipping === 0 && subtotal > 0
              ? "Free"
              : `${currency}${shipping.toLocaleString()}.00`}
          </span>
        </div>

        {subtotal > 0 && subtotal < threshold && shipping > 0 && (
          <p className="text-[11px] text-[#694630] bg-[#F5F0E5] border border-[#C8B394] px-3 py-1.5">
            Add {currency}
            {(threshold - subtotal).toLocaleString()} more for free delivery.
          </p>
        )}

        {discountAmount > 0 && (
          <div className="flex justify-between text-[#2D4A36]">
            <span>Discount ({couponCode})</span>
            <span className="font-semibold tabular-nums">
              -{currency}
              {discountAmount.toLocaleString()}.00
            </span>
          </div>
        )}

        <div className="h-px bg-[#C8B394] my-1" />

        <div className="flex justify-between items-baseline text-base font-semibold text-[#211A15]">
          <span className="font-editorial text-xl">Total</span>
          <span className="font-sans-ui text-lg text-[#38251B] tabular-nums">
            {currency}
            {total.toLocaleString()}.00
          </span>
        </div>
      </div>
    </div>
  );
};

export default CartTotal;
