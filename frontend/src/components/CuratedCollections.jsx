import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { divineAssets } from "../assets/divinekarts/assets";
import SectionHeading from "./ui/SectionHeading";

const COLLECTIONS = [
  {
    title: "Wooden Decor",
    subtitle: "Hand-Carved Mango Wood & Walnut Altars",
    category: "Wooden Heritage",
    image: divineAssets.walnutOmAltar,
    tag: "Roorkee Woodcraft",
  },
  {
    title: "Sacred Lamps",
    subtitle: "Brass & Wood Table Lamps for Prayer",
    category: "Sacred Lamps",
    image: divineAssets.sacredCrossLamp,
    tag: "Roorkee Brass",
  },
  {
    title: "Incense & Pooja",
    subtitle: "Incense Holders & Meditation Stands",
    category: "Incense & Rituals",
    image: divineAssets.obsidianOmIncense,
    tag: "Roorkee Craft",
  },
];

const CuratedCollections = () => {
  const navigate = useNavigate();

  return (
    <section className="py-16 sm:py-24 wood-grain-walnut text-[#F5F0E5] border-y border-[#AD8A50]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12">
        <SectionHeading
          eyebrow="Shop by Category"
          title="Our"
          highlight="Collections"
          subtitle="Explore handcrafted wooden altar frames, pure brass lamps, and incense holders made for daily prayers."
          dark
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          {COLLECTIONS.map((col, idx) => (
            <motion.div
              key={col.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              onClick={() =>
                navigate(`/collection?category=${encodeURIComponent(col.category)}`)
              }
              className="group cursor-pointer bg-[#4A2E22] border border-[#AD8A50]/70 hover:border-[#E9DDC7] p-3 transition-colors"
            >
              <div className="relative aspect-[4/5] overflow-hidden border border-[#694630]">
                <img
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 bg-[#211A15]/90 border border-[#AD8A50] px-2.5 py-1">
                  <span className="font-crest text-[9px] tracking-[0.2em] uppercase text-[#E9DDC7]">
                    {col.tag}
                  </span>
                </div>
              </div>

              <div className="pt-4 pb-2 px-1 flex items-end justify-between gap-3">
                <div>
                  <h3 className="font-editorial text-2xl font-medium text-[#F5F0E5]">
                    {col.title}
                  </h3>
                  <p className="text-xs text-[#C8B394] mt-1">{col.subtitle}</p>
                </div>
                <span className="w-9 h-9 shrink-0 bg-[#38251B] border border-[#AD8A50] flex items-center justify-center text-[#AD8A50] group-hover:bg-[#AD8A50] group-hover:text-[#211A15] transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CuratedCollections;
