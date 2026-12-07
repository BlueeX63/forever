import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { shopContext } from "../context/ShopContext";
import ProductCard from "../components/ui/ProductCard";
import WoodenButton from "../components/ui/WoodenButton";
import { RoyalPageHeader, BrassRivets } from "../components/ui/DivineCrest";

const Wishlist = () => {
  const navigate = useNavigate();
  const { products, wishlist } = useContext(shopContext);

  const savedProducts = products.filter((p) =>
    Array.isArray(wishlist) ? wishlist.includes(p._id) : false
  );

  return (
    <div className="bg-[#F5F0E5] min-h-[75vh]">
      <RoyalPageHeader
        eyebrow="Saved Items"
        title="Your"
        highlight="Wishlist"
        subtitle="Save your favorite wooden altars, brass lamps, and spiritual decor for later."
      />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-12">
        {savedProducts.length === 0 ? (
          <div className="relative wood-grain-walnut text-[#F5F0E5] border-2 border-[#AD8A50] py-16 px-8 text-center max-w-xl mx-auto">
            <BrassRivets />
            <Heart className="w-9 h-9 text-[#AD8A50] mx-auto mb-3 stroke-[1.5]" />
            <p className="font-editorial text-3xl text-[#F5F0E5]">
              Your Wishlist is Empty
            </p>
            <p className="text-sm text-[#C8B394] mt-2">
              Tap the heart icon on any product to save it here.
            </p>
            <div className="mt-8">
              <WoodenButton
                variant="primary"
                size="lg"
                hanging
                onClick={() => navigate("/collection")}
              >
                Shop Collection
              </WoodenButton>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {savedProducts.map((product, idx) => (
              <ProductCard key={product._id} product={product} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
