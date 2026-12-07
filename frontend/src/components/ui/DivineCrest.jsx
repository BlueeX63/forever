import React from "react";

export const DivineCrest = ({ className = "w-7 h-7", color = "#AD8A50" }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M20 4C22.4 9.5 25.5 13 30 15C25.5 17 22.4 20.5 20 26C17.6 20.5 14.5 17 10 15C14.5 13 17.6 9.5 20 4Z"
      stroke={color}
      strokeWidth="1.25"
    />
    <path
      d="M11 22C7.5 23 5 25.8 4 29C8.5 29.2 12.5 27.6 15.5 25"
      stroke={color}
      strokeWidth="1.1"
    />
    <path
      d="M29 22C32.5 23 35 25.8 36 29C31.5 29.2 27.5 27.6 24.5 25"
      stroke={color}
      strokeWidth="1.1"
    />
    <path d="M6 34H34" stroke={color} strokeWidth="1.1" />
    <circle cx="20" cy="15" r="1.8" fill={color} />
  </svg>
);

export const RoyalDivider = ({ className = "my-8", dark = false }) => {
  const lineColor = dark ? "bg-[#694630]" : "bg-[#C8B394]";
  const goldColor = "#AD8A50";
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`}>
      <span className={`h-px flex-1 max-w-[140px] ${lineColor}`} />
      <svg
        viewBox="0 0 36 16"
        fill="none"
        className="w-9 h-4 shrink-0"
        aria-hidden="true"
      >
        <path d="M2 8H11L18 2L25 8H34" stroke={goldColor} strokeWidth="1.1" />
        <path d="M11 8L18 14L25 8" stroke={goldColor} strokeWidth="1.1" />
        <circle cx="18" cy="8" r="1.6" fill={goldColor} />
      </svg>
      <span className={`h-px flex-1 max-w-[140px] ${lineColor}`} />
    </div>
  );
};

export const BrassRivets = () => (
  <>
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-2 left-2 w-2 h-2 rounded-full bg-[#AD8A50] border border-[#211A15] z-10"
    />
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-2 right-2 w-2 h-2 rounded-full bg-[#AD8A50] border border-[#211A15] z-10"
    />
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-2 left-2 w-2 h-2 rounded-full bg-[#AD8A50] border border-[#211A15] z-10"
    />
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-2 right-2 w-2 h-2 rounded-full bg-[#AD8A50] border border-[#211A15] z-10"
    />
  </>
);

export const RoyalPageHeader = ({ eyebrow, title, highlight, subtitle }) => (
  <section className="relative wood-grain-walnut text-[#F5F0E5] border-b-2 border-[#AD8A50] overflow-hidden">
    <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-14 relative">
      <div className="border border-[#AD8A50]/45 bg-[#261B14]/65 px-6 sm:px-10 py-10 relative">
        <BrassRivets />
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-3 mb-3">
            <span className="w-6 h-px bg-[#AD8A50]" />
            <span className="font-crest text-[10px] sm:text-[11px] tracking-[0.26em] uppercase text-[#AD8A50]">
              {eyebrow}
            </span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.35rem] font-medium leading-[1.08] text-[#F5F0E5]">
            {title}{" "}
            {highlight && (
              <span className="italic font-normal text-[#E9DDC7]">
                {highlight}
              </span>
            )}
          </h1>
          {subtitle && (
            <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#C8B394] max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  </section>
);
