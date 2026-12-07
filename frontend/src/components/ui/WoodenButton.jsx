import React from "react";
import { motion } from "framer-motion";

const BrassEyelet = ({ className = "" }) => (
  <svg
    viewBox="0 0 16 16"
    className={`w-3.5 h-3.5 pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="6.5" fill="#4A2E22" stroke="#211A15" strokeWidth="1" />
    <circle cx="8" cy="8" r="5" fill="#AD8A50" stroke="#694630" strokeWidth="0.9" />
    <circle cx="8" cy="8" r="2.3" fill="#1B130E" stroke="#E9DDC7" strokeWidth="0.5" strokeOpacity="0.45" />
  </svg>
);

const HangingKnotCord = ({ className = "" }) => (
  <svg
    viewBox="0 0 18 22"
    className={`w-4 h-5 pointer-events-none ${className}`}
    aria-hidden="true"
  >
    {/* Braided vertical rope */}
    <path d="M9 0 V14" stroke="#896447" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M7.5 2 L10.5 5 M7.5 6 L10.5 9 M7.5 10 L10.5 13" stroke="#C8B394" strokeWidth="1" />
    {/* Rope knot */}
    <rect x="4.5" y="12" width="9" height="5.5" rx="2" fill="#896447" stroke="#38251B" strokeWidth="1" />
    <path d="M5.5 14 L12.5 16 M5.5 16 L12.5 14" stroke="#C8B394" strokeWidth="0.9" />
    {/* Cord tail into eyelet */}
    <path d="M9 17.5 V22" stroke="#694630" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const IronCarabiner = () => (
  <svg
    viewBox="0 0 24 44"
    className="w-5 h-9 pointer-events-none drop-shadow-[0_2px_3px_rgba(20,14,10,0.55)]"
    aria-hidden="true"
  >
    {/* Rope hitch connecting carabiner to top-left eyelet */}
    <path d="M13 3 C16 3, 18 5, 18 7" stroke="#896447" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    {/* Forged dark iron carabiner body */}
    <rect
      x="4"
      y="6"
      width="14"
      height="32"
      rx="7"
      fill="none"
      stroke="#2D2825"
      strokeWidth="4.2"
    />
    <rect
      x="4"
      y="6"
      width="14"
      height="32"
      rx="7"
      fill="none"
      stroke="#5A534E"
      strokeWidth="1.4"
      strokeDasharray="18 4 12 4"
    />
    {/* Gate latch sleeve */}
    <rect x="1.8" y="16" width="4.4" height="10" rx="1.2" fill="#3C3632" stroke="#181412" strokeWidth="0.9" />
    <path d="M2.5 19 H5.5 M2.5 23 H5.5" stroke="#8E857D" strokeWidth="0.7" />
  </svg>
);

const RightRopeLacing = () => (
  <svg
    viewBox="0 0 20 34"
    className="w-4 h-7 pointer-events-none"
    aria-hidden="true"
  >
    {/* Two small right-edge grommets + braided cord lacing */}
    <circle cx="8" cy="7" r="3" fill="#AD8A50" stroke="#211A15" strokeWidth="0.9" />
    <circle cx="8" cy="7" r="1.4" fill="#1A120D" />
    <circle cx="8" cy="27" r="3" fill="#AD8A50" stroke="#211A15" strokeWidth="0.9" />
    <circle cx="8" cy="27" r="1.4" fill="#1A120D" />
    <path d="M8 7 L18 4 M8 7 L18 11" stroke="#896447" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M8 27 L18 23 M8 27 L18 30" stroke="#896447" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M8 7 L17 4.5 M8 27 L17 29.5" stroke="#C8B394" strokeWidth="0.8" strokeDasharray="2 2" />
  </svg>
);

const WoodenButton = ({
  children,
  variant = "primary",
  size = "md",
  hanging = false,
  withClasp = true,
  showChevron = true,
  className = "",
  type = "button",
  disabled = false,
  onClick,
  ...rest
}) => {
  const isCompact = size === "sm";
  const isDarkPlaque = variant === "primary" || variant === "outlineLight";
  const isGoldPlaque = variant === "gold";

  const sizeClasses = {
    sm: "px-3.5 sm:px-4 py-2 text-xs tracking-[0.1em]",
    md: "px-5 sm:px-8 py-3 text-sm sm:text-base tracking-[0.06em]",
    lg: "px-6 sm:px-10 py-3.5 text-sm sm:text-lg tracking-[0.06em]",
  };

  const plaqueClasses = isDarkPlaque
    ? "btn-wooden dk-plaque-wood text-[#E9DDC7]"
    : isGoldPlaque
    ? "dk-plaque-gold text-[#211A15] border-2 border-[#38251B] shadow-[inset_0_1px_0_rgba(245,240,229,0.5),inset_0_-3px_0_rgba(56,37,27,0.55),0_4px_10px_rgba(33,26,21,0.22)] hover:bg-[#AD8A50]"
    : "btn-parchment dk-plaque-parchment text-[#261B14]";

  return (
    <motion.button
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { y: 1.5 }}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`group relative inline-flex items-center justify-center gap-2.5 font-editorial font-semibold rounded-[6px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none overflow-visible ${
        hanging ? "mt-3" : ""
      } ${withClasp && !isCompact ? "ml-1.5" : ""} ${
        sizeClasses[size] || sizeClasses.md
      } ${plaqueClasses} ${className}`}
      {...rest}
    >
      {/* Twisted Hemp Rope Perimeter Frame */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[3px] rounded-[7px] border-[2.5px] border-dashed border-[#896447]/90 opacity-95"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] rounded-[4px] border border-[#C8B394]/25"
      />

      {/* Top Hanging Rope Knots (on hanging/large plaques) */}
      {hanging && !isCompact && (
        <>
          <HangingKnotCord className="absolute -top-5 left-4 z-10" />
          <HangingKnotCord className="absolute -top-5 right-6 z-10" />
        </>
      )}

      {/* Top-Left & Top-Right Brass Grommets */}
      {!isCompact && (
        <>
          <BrassEyelet className="absolute top-1.5 left-2.5 z-10" />
          <BrassEyelet className="absolute top-1.5 right-6 z-10" />
        </>
      )}

      {/* Left Forged Carabiner / Shackle Clasp */}
      {withClasp && !isCompact && isDarkPlaque && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -left-2.5 top-2 z-20 origin-top"
          whileHover={{ rotate: -6 }}
          transition={{ type: "spring", stiffness: 260, damping: 14 }}
        >
          <IronCarabiner />
        </motion.span>
      )}

      {/* Right Edge Rope Lacing */}
      {!isCompact && (
        <span className="pointer-events-none absolute -right-1.5 top-1/2 -translate-y-1/2 z-10">
          <RightRopeLacing />
        </span>
      )}

      {/* Engraved Label Content */}
      <span
        className={`relative z-10 inline-flex items-center justify-center gap-2 ${
          !isCompact ? "px-3" : ""
        }`}
      >
        {children}
        {showChevron && !isCompact && (
          <span
            aria-hidden="true"
            className={`font-sans-ui text-xs sm:text-sm font-normal opacity-80 transition-transform duration-200 group-hover:translate-x-1 ${
              isDarkPlaque ? "text-[#C8B394]" : "text-[#694630]"
            }`}
          >
            &rsaquo;
          </span>
        )}
      </span>
    </motion.button>
  );
};

export default WoodenButton;
