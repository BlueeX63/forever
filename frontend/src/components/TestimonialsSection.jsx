import React from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import SectionHeading from "./ui/SectionHeading";

const TESTIMONIALS = [
  {
    quote:
      "The Royal Walnut Om Stand completely transformed our home mandir. The wood grain and deep hand carving look truly royal and authentic.",
    author: "Gayatri S.",
    city: "Jaipur, Rajasthan",
    artifact: "Royal Walnut Carved Om Altar Frame",
  },
  {
    quote:
      "Our Mango Wood & Brass Cross Lamp gives off the warmest glow during evening prayers. The weight of the solid brass and wooden stand feels so premium.",
    author: "Dr. Thomas & Clara Varghese",
    city: "Kochi, Kerala",
    artifact: "Mango Wood & Cast Brass Sacred Cross Lamp",
  },
  {
    quote:
      "The Obsidian Om Incense Holder arrived safely in protective packaging. Watching the incense smoke rise through the carved arch makes every morning peaceful.",
    author: "Arjun & Meera Deshmukh",
    city: "Pune, Maharashtra",
    artifact: "Obsidian Carved Om Incense Holder",
  },
];

const TestimonialsSection = () => {
  return (
    <section className="py-16 sm:py-24 parchment-texture border-b border-[#C8B394]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12">
        <SectionHeading
          eyebrow="Customer Reviews"
          title="Trusted in Homes"
          highlight="Across India"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          {TESTIMONIALS.map((item, idx) => (
            <motion.blockquote
              key={item.author}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="bg-[#F5F0E5] border border-[#C8B394] carved-frame p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-[#AD8A50] mb-4">
                  {[...Array(5)].map((_, s) => (
                    <Star
                      key={s}
                      className="w-3.5 h-3.5 fill-[#AD8A50] text-[#AD8A50]"
                    />
                  ))}
                </div>
                <p className="font-editorial text-lg sm:text-[1.2rem] leading-relaxed text-[#211A15] italic">
                  “{item.quote}”
                </p>
              </div>

              <footer className="mt-6 pt-4 border-t border-[#E9DDC7]">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#38251B]">
                  {item.author}
                </p>
                <p className="text-[11px] text-[#896447] mt-0.5">{item.city}</p>
                <p className="text-[10px] font-crest tracking-[0.14em] uppercase text-[#AD8A50] mt-2">
                  Purchased: {item.artifact}
                </p>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
