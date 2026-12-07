import React from "react";
import { useNavigate } from "react-router-dom";
import { divineAssets } from "../assets/divinekarts/assets";
import WoodenButton from "../components/ui/WoodenButton";
import {
  RoyalPageHeader,
  RoyalDivider,
  BrassRivets,
} from "../components/ui/DivineCrest";

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-[#F5F0E5]">
      <RoyalPageHeader
        eyebrow="Our Story"
        title="About"
        highlight="DivineKarts"
        subtitle="Handcrafted wooden altars, pure brass lamps, and spiritual decor made by skilled Indian artisans."
      />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="col-span-2 bg-[#38251B] p-3 border-2 border-[#AD8A50]">
              <img
                src={divineAssets.walnutOmAltar}
                alt="Royal Walnut Carved Om Altar Frame"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
            <div className="bg-[#38251B] p-2 border border-[#AD8A50]">
              <img
                src={divineAssets.sacredCrossLamp}
                alt="Sheesham & Cast Brass Sacred Cross Table Lamp"
                className="w-full aspect-square object-cover"
              />
            </div>
            <div className="bg-[#38251B] p-2 border border-[#AD8A50]">
              <img
                src={divineAssets.obsidianOmIncense}
                alt="Obsidian Carved Om Incense Holder"
                className="w-full aspect-square object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5 text-[15px] leading-relaxed text-[#4A2E22]">
            <p className="font-crest text-[11px] tracking-[0.24em] uppercase text-[#896447]">
              Who We Are
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#211A15]">
              Made by Hand, Built to Last
            </h2>
            <p>
              DivineKarts was created with a simple goal: the spiritual pieces
              you place in your home temple or meditation corner should be made
              from real, lasting materials with traditional care.
            </p>
            <p>
              Across Jodhpur, Saharanpur, Moradabad, Jaipur, and Swamimalai, we
              partner directly with skilled artisan families who work with
              seasoned Sheesham wood, teak, and pure cast brass—finishing every
              item by hand with natural beeswax.
            </p>

            <div className="border-l-2 border-[#AD8A50] pl-6 py-4 wood-grain-walnut text-[#F5F0E5]">
              <p className="font-editorial text-xl italic">
                “We craft timeless spiritual decor designed to stay in your
                family for generations.”
              </p>
            </div>

            <div className="pt-4">
              <WoodenButton
                variant="primary"
                size="lg"
                hanging
                onClick={() => navigate("/collection")}
              >
                Shop Collection
              </WoodenButton>
            </div>
          </div>
        </div>

        <RoyalDivider className="my-16" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              tag: "Quality",
              title: "Real Wood & Pure Brass",
              desc: "Made from seasoned Sheesham, Burma teak, stoneware, and solid brass—never cheap plastic or hollow resin.",
            },
            {
              tag: "Craftsmanship",
              title: "Handmade in India",
              desc: "Every piece is inspected in our Jaipur workshop and crafted by experienced Indian woodcarvers and brass workers.",
            },
            {
              tag: "Support",
              title: "Safe Delivery & Easy Returns",
              desc: "Protected in heavy cushioned packaging with insured delivery and a simple 7-day return policy.",
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className="relative wood-grain-walnut text-[#F5F0E5] border-2 border-[#AD8A50] p-8"
            >
              <BrassRivets />
              <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#AD8A50] mb-2">
                {pillar.tag}
              </p>
              <h3 className="font-editorial text-2xl font-medium text-[#F5F0E5] mb-3">
                {pillar.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#C8B394]">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;
