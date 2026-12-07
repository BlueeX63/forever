import React from "react";
import { Link } from "react-router-dom";
import { PackageCheck, RefreshCw, ShieldCheck } from "lucide-react";
import WoodenButton from "../components/ui/WoodenButton";
import { RoyalPageHeader, BrassRivets } from "../components/ui/DivineCrest";

const ShippingReturns = () => {
  return (
    <div className="bg-[#F5F0E5] min-h-[75vh]">
      <RoyalPageHeader
        eyebrow="Delivery & Refunds"
        title="Shipping &"
        highlight="7-Day Returns"
        subtitle="Every product is carefully packed in cushioned protective boxes and backed by our 7-day easy return policy."
      />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-14 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="relative wood-grain-walnut text-[#F5F0E5] border-2 border-[#AD8A50] p-8 space-y-4">
          <BrassRivets />
          <div className="w-11 h-11 bg-[#211A15] border border-[#AD8A50] flex items-center justify-center">
            <PackageCheck className="w-5 h-5 text-[#AD8A50]" />
          </div>
          <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#AD8A50]">
            Delivery Info
          </p>
          <h2 className="font-editorial text-3xl text-[#F5F0E5]">
            Safe Protective Packaging
          </h2>
          <p className="text-sm leading-relaxed text-[#C8B394]">
            Every idol, wooden altar, and brass lamp is checked before shipping
            and packed in moisture-proof, cushioned boxes. Orders ship within
            24–48 business hours with full transit protection.
          </p>
        </section>

        <section className="relative parchment-texture border-2 border-[#694630] carved-frame p-8 space-y-4">
          <BrassRivets />
          <div className="w-11 h-11 bg-[#38251B] border border-[#AD8A50] flex items-center justify-center">
            <RefreshCw className="w-5 h-5 text-[#AD8A50]" />
          </div>
          <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#896447]">
            7-Day Easy Return
          </p>
          <h2 className="font-editorial text-3xl text-[#211A15]">
            Returns & Cancellations
          </h2>
          <p className="text-sm leading-relaxed text-[#4A2E22]">
            You can cancel any unshipped order directly from your My Orders
            page. Once delivered, products can be returned within 7 days from
            the order date if you are not completely satisfied.
          </p>
          <div className="pt-3 flex flex-wrap gap-4">
            <Link to="/orders">
              <WoodenButton variant="primary" size="md" hanging>
                Manage My Orders
              </WoodenButton>
            </Link>
            <Link to="/contact">
              <WoodenButton variant="secondary" size="md">
                <ShieldCheck className="w-4 h-4 text-[#694630]" />
                <span>Contact Support</span>
              </WoodenButton>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ShippingReturns;
