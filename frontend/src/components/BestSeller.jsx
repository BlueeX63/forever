import React, { useContext, useEffect, useState } from "react";
import { shopContext } from "../context/ShopContext";
import SectionHeading from "./ui/SectionHeading";
import ProductCard from "./ui/ProductCard";
import { RoyalDivider } from "./ui/DivineCrest";

const BestSeller = () => {
  const { products, productsLoaded } = useContext(shopContext);
  const [bestSellers, setBestSellers] = useState([]);

  useEffect(() => {
    const flagged = products.filter((product) => product.bestseller === true);
    setBestSellers((flagged.length > 0 ? flagged : products).slice(0, 4));
  }, [products]);

  if (productsLoaded && bestSellers.length === 0) return null;

  return (
    <section className="py-16 sm:py-24 parchment-texture border-y border-[#C8B394]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12">
        <SectionHeading
          eyebrow="Customer Favorites"
          title="Best"
          highlight="Sellers"
          subtitle="Our most-loved pieces chosen by families for home temples, meditation rooms, and special occasions."
        />

        <RoyalDivider className="my-8" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
          {bestSellers.map((product, idx) => (
            <ProductCard key={product._id} product={product} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default BestSeller;
