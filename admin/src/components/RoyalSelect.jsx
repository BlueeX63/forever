import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const RoyalSelect = ({
  value,
  onChange,
  options = [],
  placeholder = "Select option",
  disabled = false,
  variant = "parchment",
  size = "md",
  className = "",
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const normalized = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );
  const selected = normalized.find((opt) => opt.value === value);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const isWalnut = variant === "walnut";
  const isGold = variant === "gold";
  const sizeStyles = size === "sm" ? "px-3 py-2 text-xs" : "px-3.5 py-2.5 text-xs sm:text-sm";

  return (
    <div
      ref={containerRef}
      className={`relative inline-block min-w-[160px] ${className}`}
    >
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || placeholder}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2.5 border transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed text-left ${sizeStyles} ${
          isWalnut
            ? "dk-plaque-wood text-[#E9DDC7] border-[#AD8A50]"
            : isGold
            ? "bg-[#E9DDC7] text-[#38251B] border-[#AD8A50] font-semibold"
            : "bg-[#F5F0E5] text-[#211A15] border-[#896447] hover:bg-[#E9DDC7]"
        }`}
      >
        <span className="truncate font-medium tracking-[0.03em]">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          } ${isWalnut ? "text-[#AD8A50]" : "text-[#694630]"}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16 }}
            className="absolute left-0 right-0 mt-1 z-50 max-h-64 overflow-y-auto bg-[#F5F0E5] border-2 border-[#694630] shadow-[0_12px_24px_rgba(33,26,21,0.22)] py-1"
          >
            {normalized.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors border-b border-[#E9DDC7] last:border-b-0 ${
                      isSelected
                        ? "bg-[#38251B] text-[#F5F0E5] font-semibold"
                        : "text-[#211A15] hover:bg-[#E9DDC7]"
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-[#AD8A50] shrink-0" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RoyalSelect;
