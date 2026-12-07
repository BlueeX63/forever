import React, { useContext, useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Trash2, Minus, Plus } from "lucide-react";
import { shopContext } from "../context/ShopContext";
import CartTotal from "../components/CartTotal";
import WoodenButton from "../components/ui/WoodenButton";
import { RoyalPageHeader, BrassRivets } from "../components/ui/DivineCrest";

const Cart = () => {
  const navigate = useNavigate();
  const {
    products,
    currency,
    cartItems,
    updateQuantity,
    token,
    getUserCart,
    getProductPrice,
    publicCoupons,
  } = useContext(shopContext);
  const [cartData, setCartData] = useState([]);

  useEffect(() => {
    if (token) {
      getUserCart(token);
    }
  }, [token, getUserCart]);

  useEffect(() => {
    if (products.length > 0) {
      const tempData = [];
      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            tempData.push({
              _id: items,
              size: item,
              quantity: cartItems[items][item],
            });
          }
        }
      }
      setCartData(tempData);
    }
  }, [cartItems, products]);

  return (
    <div className="bg-[#F5F0E5] min-h-[75vh]">
      <RoyalPageHeader
        eyebrow="Shopping Bag"
        title="Your"
        highlight="Cart"
        subtitle="Review your selected products before proceeding to checkout."
      />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-12">
        {cartData.length === 0 ? (
          <div className="relative wood-grain-walnut text-[#F5F0E5] border-2 border-[#AD8A50] py-16 px-8 text-center max-w-2xl mx-auto">
            <BrassRivets />
            <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#AD8A50]">
              Empty Cart
            </p>
            <p className="font-editorial text-3xl sm:text-4xl text-[#F5F0E5] mt-2">
              Your Cart is Empty
            </p>
            <p className="text-sm text-[#C8B394] mt-3 max-w-md mx-auto">
              Browse our handcrafted wooden altars, brass lamps, and spiritual
              decor to add items.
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              {cartData.map((item, idx) => {
                const productData = products.find(
                  (product) => item._id === product._id
                );
                if (!productData) return null;

                return (
                  <div
                    key={`${item._id}-${item.size}-${idx}`}
                    className="border border-[#C8B394] bg-[#F5F0E5] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4 sm:gap-6">
                      <Link
                        to={`/product/${productData._id}`}
                        className="w-20 h-24 bg-[#E9DDC7] border border-[#C8B394] shrink-0 overflow-hidden"
                      >
                        <img
                          src={productData.image?.[0]}
                          alt={productData.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div>
                        <span className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#896447]">
                          {productData.category}
                        </span>
                        <Link
                          to={`/product/${productData._id}`}
                          className="block font-editorial text-xl font-medium text-[#211A15] hover:text-[#694630] mt-0.5"
                        >
                          {productData.name}
                        </Link>
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-sm">
                          <span className="font-semibold text-[#38251B] tabular-nums">
                            {currency}
                            {getProductPrice(productData, item.size).toLocaleString()}
                          </span>
                          <span className="px-2.5 py-0.5 bg-[#E9DDC7] border border-[#C8B394] text-xs text-[#4A2E22]">
                            {item.size}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="flex items-center border border-[#694630] bg-[#E9DDC7]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item._id,
                              item.size,
                              Math.max(1, item.quantity - 1)
                            )
                          }
                          aria-label="Decrease quantity"
                          className="px-2.5 py-2 text-[#38251B] hover:bg-[#DFD0B5] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3.5 text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item._id,
                              item.size,
                              item.quantity + 1
                            )
                          }
                          aria-label="Increase quantity"
                          className="px-2.5 py-2 text-[#38251B] hover:bg-[#DFD0B5] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => updateQuantity(item._id, item.size, 0)}
                        aria-label="Remove item"
                        className="p-2 text-[#7A2E26] hover:bg-[#E9DDC7] border border-transparent hover:border-[#C8B394] cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary Column */}
            <div className="lg:col-span-4 space-y-4">
              {Array.isArray(publicCoupons) && publicCoupons.length > 0 && (
                <div className="border border-[#AD8A50] bg-[#E9DDC7] p-4 space-y-2">
                  <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#694630]">
                    Available Coupon Offers
                  </p>
                  <div className="space-y-1.5">
                    {publicCoupons.map((c) => (
                      <div
                        key={c.id}
                        className="text-xs bg-[#F5F0E5] border border-[#C8B394] px-3 py-2 flex items-center justify-between gap-2"
                      >
                        <span className="font-crest font-semibold text-[#38251B]">
                          {c.code}
                        </span>
                        <span className="text-[#694630]">
                          {c.discount_percent}% off
                          {Number(c.min_order) > 0
                            ? ` (min ${currency}${c.min_order})`
                            : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <CartTotal />
              <WoodenButton
                variant="primary"
                size="lg"
                hanging
                className="w-full"
                onClick={() => navigate("/place-order")}
              >
                Proceed to Checkout
              </WoodenButton>
              <WoodenButton
                variant="secondary"
                size="md"
                className="w-full"
                onClick={() => navigate("/collection")}
              >
                Continue Shopping
              </WoodenButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
