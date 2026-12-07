import React from "react";
import { ShieldCheck, RefreshCw, PackageCheck, Headphones } from "lucide-react";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "100% Authentic Craft",
    desc: "Made from real seasoned hardwoods, pure brass, and traditional Indian finishes.",
  },
  {
    icon: PackageCheck,
    title: "Safe & Insured Delivery",
    desc: "Extra-cushioned moisture-safe packaging designed for delicate idols and lamps.",
  },
  {
    icon: RefreshCw,
    title: "7-Day Easy Returns",
    desc: "Request a hassle-free return or exchange within 7 days right from your My Orders page.",
  },
  {
    icon: Headphones,
    title: "Friendly Customer Care",
    desc: "Quick help with sizing, product care, and custom wooden altar orders.",
  },
];

const OurPolicy = () => {
  return (
    <section className="py-16 bg-[#F5F0E5] border-b border-[#C8B394]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="border border-[#C8B394] bg-[#F5F0E5] p-6 text-center flex flex-col items-center"
              >
                <div className="w-12 h-12 bg-[#38251B] border border-[#AD8A50] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#AD8A50] stroke-[1.5]" />
                </div>
                <h3 className="font-editorial text-xl font-semibold text-[#211A15]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#694630]">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default OurPolicy;
