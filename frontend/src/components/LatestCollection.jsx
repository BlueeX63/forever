import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { shopContext } from "../context/ShopContext";
import SectionHeading from "./ui/SectionHeading";
import ProductCard from "./ui/ProductCard";
import WoodenButton from "./ui/WoodenButton";
import { RoyalDivider } from "./ui/DivineCrest";

const LatestCollection = () => {
  const navigate = useNavigate();
  const { products, productsLoaded } = useContext(shopContext);
  const [latestProducts, setLatestProducts] = useState([]);

  useEffect(() => {
    setLatestProducts(products.slice(0, 8));
  }, [products]);

  return (
    <section className="py-16 sm:py-24 bg-[#F5F0E5]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12">
        <SectionHeading
          eyebrow="New Arrivals"
          title="Latest"
          highlight="Products"
          subtitle="Newly crafted wooden altars, brass lamps, and spiritual decor made by hand in small batches."
        />

        <RoyalDivider className="my-8" />

        {productsLoaded && latestProducts.length === 0 ? (
          <div className="border border-[#C8B394] bg-[#E9DDC7] p-10 text-center max-w-xl mx-auto">
            <p className="font-editorial text-2xl text-[#211A15]">
              No products available yet
            </p>
            <p className="text-sm text-[#694630] mt-1.5">
              Products added from the Admin Panel will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-10">
            {latestProducts.map((product, idx) => (
              <ProductCard key={product._id} product={product} index={idx} />
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <WoodenButton
            variant="secondary"
            size="lg"
            onClick={() => navigate("/collection")}
          >
            View All Products
          </WoodenButton>
        </div>
      </div>
    </section>
  );
};

export default LatestCollection;
