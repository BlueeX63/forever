import React, { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Search, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { shopContext } from "../context/ShopContext";

const QUICK_TERMS = [
  "Om Altar",
  "Brass Lamp",
  "Incense",
  "Mango Wood",
  "Sculpture",
];

const SearchBar = () => {
  const location = useLocation();
  const { search, setSearch, showSearch, setShowSearch } =
    useContext(shopContext);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(location.pathname.includes("collection"));
  }, [location]);

  return (
    <AnimatePresence>
      {showSearch && visible && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25 }}
          className="border-b border-[#C8B394] parchment-texture overflow-hidden"
        >
          <div className="max-w-3xl mx-auto px-4 py-6">
            <div className="flex items-center gap-3 bg-[#F5F0E5] border border-[#694630] px-4 py-3">
              <Search className="w-4 h-4 text-[#896447] shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                type="text"
                placeholder="Search sacred idols, carved wood altars, brass lamps..."
                className="flex-1 bg-transparent outline-none text-sm text-[#211A15] placeholder:text-[#896447]"
                autoFocus
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-[11px] uppercase tracking-[0.15em] text-[#694630] hover:text-[#211A15] cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowSearch(false)}
                aria-label="Close search bar"
                className="p-1 text-[#38251B] hover:text-[#AD8A50] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
              <span className="text-[10px] font-crest uppercase tracking-[0.2em] text-[#896447]">
                Curated Searches:
              </span>
              {QUICK_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setSearch(term)}
                  className="text-[11px] px-2.5 py-1 bg-[#F5F0E5] border border-[#C8B394] text-[#4A2E22] hover:border-[#38251B] cursor-pointer transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SearchBar;
