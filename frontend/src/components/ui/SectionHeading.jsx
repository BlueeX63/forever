import React from "react";
import { motion } from "framer-motion";

const SectionHeading = ({
  eyebrow,
  title,
  highlight,
  subtitle,
  align = "center",
  dark = false,
}) => {
  const isCenter = align === "center";

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`${isCenter ? "text-center mx-auto max-w-2xl" : "text-left max-w-2xl"}`}
    >
      {eyebrow && (
        <div
          className={`inline-flex items-center gap-3 mb-3 ${
            isCenter ? "justify-center" : "justify-start"
          }`}
        >
          <span className="w-6 h-px bg-[#AD8A50]" />
          <span
            className={`font-crest text-[11px] tracking-[0.26em] uppercase ${
              dark ? "text-[#C8B394]" : "text-[#896447]"
            }`}
          >
            {eyebrow}
          </span>
          <span className="w-6 h-px bg-[#AD8A50]" />
        </div>
      )}

      <h2
        className={`font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.12] tracking-[-0.01em] ${
          dark ? "text-[#F5F0E5]" : "text-[#211A15]"
        }`}
      >
        {title}{" "}
        {highlight && (
          <span className="italic font-normal text-[#AD8A50]">{highlight}</span>
        )}
      </h2>

      {subtitle && (
        <p
          className={`mt-3.5 text-sm sm:text-[15px] leading-relaxed font-normal ${
            dark ? "text-[#C8B394]" : "text-[#694630]"
          }`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};

export default SectionHeading;
