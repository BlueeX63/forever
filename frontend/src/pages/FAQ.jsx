import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, ShieldCheck, Sparkles, Compass } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { RoyalPageHeader, BrassRivets } from "../components/ui/DivineCrest";
import WoodenButton from "../components/ui/WoodenButton";

const FAQ_CATEGORIES = [
  {
    group: "Materials & Product Care",
    items: [
      {
        q: "Are your wooden altars and lamps made from solid wood?",
        a: "Yes. Every wooden product is crafted from real seasoned North Indian Mango wood, walnut, or teak wood—never particleboard, MDF, or plastic.",
      },
      {
        q: "How do I clean brass and wood products?",
        a: "Wipe wooden surfaces gently with a dry soft cloth and apply beeswax polish once a year if needed. Pure brass can be buffed lightly with a dry microfiber cloth.",
      },
    ],
  },
  {
    group: "Shipping, Custom Sizes & Returns",
    items: [
      {
        q: "How are delicate idols and lamps packed for shipping?",
        a: "Each item is wrapped in moisture-safe protective layers, cushioned firmly, and packed in heavy-duty boxes so it arrives safely.",
      },
      {
        q: "What is your cancellation and 7-day return policy?",
        a: "You can cancel an order directly from your My Orders page before it is delivered. Delivered orders are covered by a 7-day easy return policy from the order date.",
      },
      {
        q: "Can I order a custom size for my home temple?",
        a: "Yes. Our craftsmen can make custom altar sizes and wooden frames. Contact us with your measurements and we will be glad to help.",
      },
    ],
  },
];

const FAQ = () => {
  const navigate = useNavigate();
  const [openKey, setOpenKey] = useState("0-0");

  return (
    <div className="bg-[#F5F0E5] min-h-[78vh]">
      <RoyalPageHeader
        eyebrow="Help & Support"
        title="Frequently Asked"
        highlight="Questions"
        subtitle="Clear answers about wood & brass care, safe packaging, custom sizes, and 7-day returns."
      />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <aside className="lg:col-span-4 space-y-6">
          <div className="relative wood-grain-walnut text-[#F5F0E5] border-2 border-[#AD8A50] p-7">
            <BrassRivets />
            <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#AD8A50]">
              Our Promise
            </p>
            <h2 className="font-editorial text-3xl font-medium mt-2">
              Need More <span className="italic text-[#E9DDC7]">Help?</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#C8B394] leading-relaxed mt-3">
              Every order includes simple wood & brass care tips and our 7-day
              easy return guarantee.
            </p>

            <div className="mt-6 pt-5 border-t border-[#694630] space-y-3 text-xs text-[#E9DDC7]">
              <div className="flex items-center gap-2.5">
                <Compass className="w-4 h-4 text-[#AD8A50] shrink-0" />
                <span>Handcrafted in Roorkee, India</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-[#AD8A50] shrink-0" />
                <span>Pure Brass & Solid Wood</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#AD8A50] shrink-0" />
                <span>7-Day Easy Returns</span>
              </div>
            </div>

            <div className="mt-8">
              <WoodenButton
                variant="primary"
                size="md"
                hanging
                onClick={() => navigate("/contact")}
              >
                Contact Us
              </WoodenButton>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-8 space-y-10">
          {FAQ_CATEGORIES.map((section, sIdx) => (
            <div key={section.group}>
              <div className="flex items-center gap-3 mb-4">
                <span className="w-5 h-px bg-[#AD8A50]" />
                <h2 className="font-crest text-xs tracking-[0.24em] uppercase text-[#694630]">
                  {section.group}
                </h2>
              </div>

              <div className="space-y-4">
                {section.items.map((item, iIdx) => {
                  const key = `${sIdx}-${iIdx}`;
                  const isOpen = openKey === key;
                  return (
                    <div
                      key={item.q}
                      className={`border transition-colors ${
                        isOpen
                          ? "border-[#AD8A50] bg-[#E9DDC7]"
                          : "border-[#896447] bg-[#F5F0E5]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenKey(isOpen ? "" : key)}
                        className={`w-full px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors ${
                          isOpen
                            ? "wood-grain-walnut text-[#F5F0E5] border-b border-[#AD8A50]"
                            : "hover:bg-[#E9DDC7]/60 text-[#211A15]"
                        }`}
                      >
                        <span className="font-editorial text-xl sm:text-2xl font-medium">
                          {item.q}
                        </span>
                        <span
                          className={`w-8 h-8 shrink-0 border flex items-center justify-center ${
                            isOpen
                              ? "border-[#AD8A50] bg-[#211A15] text-[#AD8A50]"
                              : "border-[#896447] bg-[#E9DDC7] text-[#38251B]"
                          }`}
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-300 ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.24 }}
                            className="overflow-hidden"
                          >
                            <div className="px-6 py-5 text-sm leading-relaxed text-[#38251B] parchment-texture">
                              {item.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;
