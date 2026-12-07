import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { Heart, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { shopContext } from "../../context/ShopContext";

const ProductCard = ({ product, index = 0 }) => {
  const { currency, wishlist, toggleWishlist } = useContext(shopContext);
  const isSaved = Array.isArray(wishlist) && wishlist.includes(product._id);
  const inStock = (product.stock ?? 10) > 0;

  const sizePriceVals = product.sizePrices
    ? Object.values(product.sizePrices)
        .map(Number)
        .filter((v) => !Number.isNaN(v) && v > 0)
    : [];
  const hasMultiplePrices = new Set(sizePriceVals).size > 1;
  const displayPrice =
    sizePriceVals.length > 0 ? Math.min(...sizePriceVals) : Number(product.price);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.24) }}
      className="group relative flex flex-col bg-[#F5F0E5] border border-[#C8B394] hover:border-[#896447] transition-colors duration-300"
    >
      <span className="pointer-events-none absolute top-1.5 left-1.5 w-2 h-2 border-t border-l border-[#AD8A50]/60 z-10" />
      <span className="pointer-events-none absolute top-1.5 right-1.5 w-2 h-2 border-t border-r border-[#AD8A50]/60 z-10" />

      <div className="relative aspect-[4/5] overflow-hidden bg-[#E9DDC7]">
        <Link to={`/product/${product._id}`} className="block w-full h-full">
          <img
            src={product.image?.[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.bestseller && (
            <span className="bg-[#38251B] text-[#E9DDC7] border border-[#AD8A50] px-2.5 py-1 text-[10px] font-crest tracking-[0.18em] uppercase">
              Bestseller
            </span>
          )}
          {!inStock && (
            <span className="bg-[#211A15] text-[#C8B394] border border-[#694630] px-2.5 py-1 text-[10px] font-crest tracking-[0.16em] uppercase">
              Out of Stock
            </span>
          )}
        </div>

        <button
          type="button"
          aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product._id);
          }}
          className={`absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center border transition-colors cursor-pointer ${
            isSaved
              ? "bg-[#38251B] border-[#AD8A50] text-[#AD8A50]"
              : "bg-[#F5F0E5]/95 border-[#C8B394] text-[#4A2E22] hover:bg-[#38251B] hover:text-[#F5F0E5] hover:border-[#AD8A50]"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isSaved ? "fill-[#AD8A50]" : ""}`} />
        </button>

        <Link
          to={`/product/${product._id}`}
          className="absolute inset-x-0 bottom-0 bg-[#38251B]/95 border-t border-[#AD8A50] text-[#F5F0E5] px-4 py-2.5 flex items-center justify-between text-[11px] font-crest tracking-[0.2em] uppercase translate-y-full group-hover:translate-y-0 transition-transform duration-300"
        >
          <span>View Product</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#AD8A50]" />
        </Link>
      </div>

      <Link
        to={`/product/${product._id}`}
        className="flex flex-col flex-1 justify-between p-4 border-t border-[#C8B394]/80 bg-[#F5F0E5]"
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[10px] font-crest tracking-[0.18em] uppercase text-[#896447] truncate">
              {product.category}
            </span>
            <span className="text-[10px] text-[#896447] tracking-wider uppercase shrink-0">
              {product.subCategory}
            </span>
          </div>
          <h3 className="font-editorial text-lg sm:text-[1.22rem] leading-snug font-medium text-[#211A15] group-hover:text-[#694630] transition-colors line-clamp-2">
            {product.name}
          </h3>
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#E9DDC7] flex items-center justify-between">
          <p className="font-sans-ui text-sm font-semibold text-[#38251B] tabular-nums">
            {hasMultiplePrices ? "From " : ""}
            {currency}
            {displayPrice.toLocaleString()}
          </p>
          <span className="text-[11px] text-[#694630] font-medium">
            {inStock ? "In Stock" : "Out of Stock"}
          </span>
        </div>
      </Link>
    </motion.article>
  );
};

export default ProductCard;
