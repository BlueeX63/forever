import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Hammer, Award, Flame } from "lucide-react";
import { divineAssets } from "../assets/divinekarts/assets";
import WoodenButton from "./ui/WoodenButton";

const BrandStorySection = () => {
  const navigate = useNavigate();

  return (
    <section className="py-16 sm:py-24 bg-[#F5F0E5] border-b border-[#C8B394]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Image Composition */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 grid grid-cols-12 gap-4 items-center"
          >
            <div className="col-span-7 bg-[#E9DDC7] p-2.5 border border-[#896447]">
              <img
                src={divineAssets.sacredCrossLamp}
                alt="Handcrafted wood and brass table lamp craftsmanship"
                className="w-full aspect-[3/4] object-cover"
              />
            </div>
            <div className="col-span-5 flex flex-col gap-4">
              <div className="bg-[#38251B] p-2 border border-[#AD8A50]">
                <img
                  src={divineAssets.obsidianOmIncense}
                  alt="Obsidian Om meditation incense holder"
                  className="w-full aspect-square object-cover"
                />
              </div>
              <div className="parchment-texture border border-[#C8B394] p-4">
                <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#896447]">
                  Indian Craftsmanship
                </p>
                <p className="font-editorial text-xl text-[#211A15] mt-1 leading-snug">
                  Crafted with Care, Built for Generations.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Editorial Narrative */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="w-6 h-px bg-[#AD8A50]" />
              <span className="font-crest text-[11px] tracking-[0.24em] uppercase text-[#896447]">
                Our Story
              </span>
            </div>

            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.85rem] font-medium leading-[1.12] text-[#211A15]">
              Inspired by Royal Palaces &{" "}
              <span className="italic text-[#694630]">Traditional Temples</span>
            </h2>

            <p className="mt-5 text-[15px] leading-relaxed text-[#4A2E22]">
              Every DivineKarts product is made from real seasoned Sheesham wood,
              teak, or solid brass. We work directly with skilled artisan
              families across Jaipur, Jodhpur, Varanasi, and Moradabad who have
              practiced traditional wood carving and brass casting for decades.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-[#694630]">
              We never use cheap plastic or hollow resin. Each piece is
              hand-finished with natural beeswax and pure brass accents so it
              looks even richer with time.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-[#C8B394]">
              <div className="flex items-start gap-2.5">
                <Hammer className="w-4 h-4 text-[#AD8A50] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#211A15]">
                    Hand-Carved
                  </p>
                  <p className="text-xs text-[#694630] mt-0.5">
                    Real solid wood craft
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Flame className="w-4 h-4 text-[#AD8A50] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#211A15]">
                    Pure Brass
                  </p>
                  <p className="text-xs text-[#694630] mt-0.5">
                    Heavy solid metal finish
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Award className="w-4 h-4 text-[#AD8A50] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#211A15]">
                    Verified Quality
                  </p>
                  <p className="text-xs text-[#694630] mt-0.5">
                    Inspected before shipping
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <WoodenButton
                variant="primary"
                onClick={() => navigate("/about")}
              >
                Read About Us
              </WoodenButton>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default BrandStorySection;
