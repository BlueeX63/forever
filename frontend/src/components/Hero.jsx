import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Compass, Award, ShieldCheck } from "lucide-react";
import { divineAssets } from "../assets/divinekarts/assets";
import { shopContext } from "../context/ShopContext";
import WoodenButton from "./ui/WoodenButton";
import { BrassRivets } from "./ui/DivineCrest";

const HERO_SLIDES = [
  {
    id: "01",
    image: divineAssets.walnutOmAltar,
    alt: "Royal Walnut Carved Om Altar Frame in Mandir Sanctuary",
    caption: "Jodhpur Royal Guild • Antique Walnut",
    pieceName: "Royal Walnut Carved Om Altar Frame",
    category: "Wooden Heritage",
  },
  {
    id: "02",
    image: divineAssets.sacredCrossLamp,
    alt: "Sheesham & Cast Brass Sacred Cross Table Lamp",
    caption: "Saharanpur & Moradabad • Wood & Brass",
    pieceName: "Sheesham & Cast Brass Sacred Lamp",
    category: "Sacred Lamps",
  },
  {
    id: "03",
    image: divineAssets.obsidianOmIncense,
    alt: "Obsidian Carved Om Incense Cone Sanctuary",
    caption: "Jaipur Stoneware • Obsidian Lacquer",
    pieceName: "Obsidian Carved Om Incense Vessel",
    category: "Incense & Rituals",
  },
];

const Hero = () => {
  const navigate = useNavigate();
  const { siteSettings } = useContext(shopContext);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    HERO_SLIDES.forEach((slide) => {
      const img = new Image();
      img.src = slide.image;
    });
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SLIDES[activeSlide];
  const companions = HERO_SLIDES.filter((_, idx) => idx !== activeSlide);

  return (
    <section className="relative parchment-texture border-b-2 border-[#694630] overflow-hidden">
      {/* Old-Money Architectural Brown Structural Framing */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8 lg:px-12 py-6 sm:py-10 lg:py-14">
        <div className="relative border-2 border-[#694630] bg-[#F5F0E5] p-4 sm:p-8 lg:p-12 shadow-[0_14px_34px_rgba(56,37,27,0.12)]">
          {/* Inner Antique Brass Hairline & Corner Rivets */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 sm:inset-2.5 border border-[#AD8A50]/55"
          />
          <BrassRivets />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Old-Money Editorial Narrative */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex flex-col items-start min-w-0"
            >
              <div className="inline-flex items-center gap-2.5 sm:gap-3 mb-3 sm:mb-4">
                <span className="w-5 sm:w-7 h-px bg-[#AD8A50] shrink-0" />
                <span className="font-crest text-[9px] sm:text-[11px] tracking-[0.18em] sm:tracking-[0.24em] uppercase text-[#694630]">
                  {siteSettings?.heroEyebrow ||
                    "HANDCRAFTED IN INDIA • ROYAL SPIRITUAL DECOR"}
                </span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[4.25rem] xl:text-[4.65rem] font-medium leading-[0.98] tracking-[-0.015em] text-[#211A15]">
                Timeless
                <br />
                Sacred{" "}
                <span className="italic font-normal text-[#694630]">Craft.</span>
              </h1>

              <p className="mt-4 sm:mt-5 text-sm sm:text-[15px] leading-relaxed text-[#4A2E22] max-w-lg">
                {siteSettings?.heroSubheadline ||
                  "Hand-carved wooden altars, pure brass temple lamps, and incense holders made by skilled Indian artisans for your home and prayer room."}
              </p>

              {/* Signature Rope-Bound Hanging Wooden CTA + Secondary Parchment CTA */}
              <div className="mt-6 sm:mt-8 w-full sm:w-auto flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-4 sm:gap-5">
                <WoodenButton
                  variant="primary"
                  size="lg"
                  hanging
                  onClick={() => navigate("/collection")}
                  className="w-full sm:w-auto"
                >
                  {siteSettings?.heroPrimaryCta || "Shop Collection"}
                </WoodenButton>

                <WoodenButton
                  variant="secondary"
                  size="lg"
                  hanging
                  onClick={() => navigate("/about")}
                  className="w-full sm:w-auto"
                >
                  {siteSettings?.heroSecondaryCta || "About Us"}
                </WoodenButton>
              </div>

              {/* Simple Heritage Credentials */}
              <div className="mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-[#C8B394] w-full grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-[#AD8A50] mb-1">
                    <Compass className="w-3.5 h-3.5" />
                    <span className="font-crest text-[9px] tracking-[0.2em] uppercase text-[#896447]">
                      Artisans
                    </span>
                  </div>
                  <p className="font-editorial text-xl font-semibold text-[#211A15]">
                    Handmade
                  </p>
                  <p className="text-[11px] text-[#694630]">Indian Craftsmanship</p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-[#AD8A50] mb-1">
                    <Award className="w-3.5 h-3.5" />
                    <span className="font-crest text-[9px] tracking-[0.2em] uppercase text-[#896447]">
                      Quality
                    </span>
                  </div>
                  <p className="font-editorial text-xl font-semibold text-[#211A15]">
                    Pure Brass
                  </p>
                  <p className="text-[11px] text-[#694630]">& Solid Wood</p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-[#AD8A50] mb-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span className="font-crest text-[9px] tracking-[0.2em] uppercase text-[#896447]">
                      Delivery
                    </span>
                  </div>
                  <p className="font-editorial text-xl font-semibold text-[#211A15]">
                    Insured
                  </p>
                  <p className="text-[11px] text-[#694630]">7-Day Returns</p>
                </div>
              </div>

              {/* Estate Slide Switcher (01  02  03) */}
              <div className="mt-6 pt-4 border-t border-[#E9DDC7] w-full flex items-center justify-between">
                <div className="flex items-center gap-6">
                  {HERO_SLIDES.map((slide, idx) => {
                    const active = idx === activeSlide;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className={`relative pb-1 text-xs tracking-[0.22em] cursor-pointer transition-colors ${
                          active
                            ? "text-[#38251B] font-semibold"
                            : "text-[#896447] hover:text-[#38251B]"
                        }`}
                      >
                        {slide.id}
                        {active && (
                          <motion.span
                            layoutId="oldMoneySlideLine"
                            className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#AD8A50]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)
                  }
                  className="inline-flex items-center gap-1.5 font-crest text-[10px] tracking-[0.2em] uppercase text-[#694630] hover:text-[#211A15] cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#AD8A50]" />
                </button>
              </div>
            </motion.div>

            {/* Right Brown Architectural Timber Pavilion & Beige Sanctuary Gallery */}
            <div className="lg:col-span-6 min-w-0">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                {/* Main Brown Carved Arch Pavilion */}
                <div className="sm:col-span-8 flex flex-col max-w-md mx-auto w-full sm:max-w-none">
                  <div className="wood-grain-walnut border-2 border-[#4A2E22] p-2.5 sm:p-3.5 rounded-t-[150px] sm:rounded-t-[190px] shadow-[0_14px_30px_rgba(33,26,21,0.22)]">
                    <div className="bg-[#C8B394] border border-[#AD8A50] p-1.5 rounded-t-[142px] sm:rounded-t-[178px]">
                      <div className="relative w-full aspect-[3/4] rounded-t-[136px] sm:rounded-t-[172px] overflow-hidden bg-[#211A15]">
                        <AnimatePresence initial={false}>
                          <motion.img
                            key={current.id}
                            src={current.image}
                            alt={current.alt}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.45, ease: "easeInOut" }}
                            onClick={() =>
                              navigate(
                                `/collection?category=${encodeURIComponent(
                                  current.category
                                )}`
                              )
                            }
                            className="absolute inset-0 w-full h-full object-cover cursor-pointer"
                          />
                        </AnimatePresence>

                        <div className="absolute inset-x-0 bottom-0 z-10 wood-grain-walnut border-t border-[#AD8A50] px-3.5 sm:px-4 py-2.5 sm:py-3">
                          <p className="font-crest text-[8px] sm:text-[9px] tracking-[0.18em] sm:tracking-[0.2em] uppercase text-[#AD8A50] truncate">
                            {current.caption}
                          </p>
                          <p className="font-editorial text-sm sm:text-lg text-[#F5F0E5] truncate mt-0.5">
                            {current.pieceName}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Carved Brown Timber Plinth Base */}
                  <div className="mx-2 h-3 sm:h-3.5 wood-grain-mahogany border-x-2 border-b-2 border-[#211A15]" />
                </div>

                {/* Companion Walnut-Framed Gallery Stack */}
                <div className="sm:col-span-4 grid grid-cols-2 sm:flex sm:flex-col gap-3 sm:gap-4 justify-between">
                  {companions.map((item) => {
                    const slideIdx = HERO_SLIDES.findIndex(
                      (s) => s.id === item.id
                    );
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveSlide(slideIdx)}
                        className="group text-left wood-grain-walnut border border-[#694630] hover:border-[#AD8A50] p-2 transition-colors cursor-pointer flex flex-col min-w-0"
                      >
                        <div className="relative w-full aspect-[4/3] sm:flex-1 overflow-hidden border border-[#AD8A50]/40 bg-[#E9DDC7]">
                          <img
                            src={item.image}
                            alt={item.alt}
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <div className="pt-2 px-1 min-w-0">
                          <p className="font-crest text-[8px] tracking-[0.18em] uppercase text-[#AD8A50]">
                            Gallery {item.id}
                          </p>
                          <p className="font-editorial text-xs sm:text-sm text-[#F5F0E5] truncate">
                            {item.category}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
