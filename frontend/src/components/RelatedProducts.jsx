import React, { useContext, useEffect, useState } from "react";
import { shopContext } from "../context/ShopContext";
import SectionHeading from "./ui/SectionHeading";
import ProductCard from "./ui/ProductCard";

const RelatedProducts = ({ category, subCategory, currentId }) => {
  const { products } = useContext(shopContext);
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    const filtered = products
      .filter((item) => item._id !== currentId)
      .filter(
        (item) => item.category === category || item.subCategory === subCategory
      );
    setRelatedProducts(
      (filtered.length > 0
        ? filtered
        : products.filter((i) => i._id !== currentId)
      ).slice(0, 4)
    );
  }, [products, category, subCategory, currentId]);

  if (relatedProducts.length === 0) return null;

  return (
    <section className="py-16 border-t border-[#C8B394] mt-16">
      <SectionHeading
        eyebrow="You May Also Like"
        title="Related"
        highlight="Products"
        align="left"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
        {relatedProducts.map((product, idx) => (
          <ProductCard key={product._id} product={product} index={idx} />
        ))}
      </div>
    </section>
  );
};

export default RelatedProducts;
