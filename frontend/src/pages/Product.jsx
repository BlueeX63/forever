import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  Star,
  Heart,
  ShieldCheck,
  Truck,
  RefreshCw,
  Minus,
  Plus,
  ChevronRight,
} from "lucide-react";
import { shopContext } from "../context/ShopContext";
import RelatedProducts from "../components/RelatedProducts";
import WoodenButton from "../components/ui/WoodenButton";
import RoyalSelect from "../components/ui/RoyalSelect";
import { applySeoMeta, setProductJsonLd } from "../utils/seo";

const Product = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const {
    products,
    currency,
    addToCart,
    wishlist,
    toggleWishlist,
    backend_url,
    token,
    getProductPrice,
    lastReviewEventAt,
  } = useContext(shopContext);

  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("craft");
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: "",
    comment: "",
  });

  useEffect(() => {
    const found = products.find((item) => item._id === productId);
    if (found) {
      setProduct(found);
      setActiveImage(found.image?.[0] || "");
      setSelectedSize(found.sizes?.[0] || "");
      setQuantity(1);
    } else if (productId) {
      axios
        .post(`${backend_url}/api/product/single`, { productId })
        .then((res) => {
          if (res.data.success && res.data.product) {
            setProduct(res.data.product);
            setActiveImage(res.data.product.image?.[0] || "");
            setSelectedSize(res.data.product.sizes?.[0] || "");
          }
        })
        .catch(() => {});
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [products, productId, backend_url]);

  useEffect(() => {
    if (!product) return;
    const activePrice = getProductPrice(product, selectedSize);
    applySeoMeta({
      title: `${product.name} | DivineKarts`,
      description: String(product.description || "").slice(0, 155),
      canonicalPath: `/product/${product._id}`,
      image: product.image?.[0],
      robots: "index, follow",
    });
    setProductJsonLd(product, activePrice);
    return () => setProductJsonLd(null);
  }, [product, selectedSize, getProductPrice]);

  useEffect(() => {
    const loadReviews = async () => {
      try {
        const res = await axios.get(
          `${backend_url}/api/store/reviews/${productId}`
        );
        if (res.data.success) {
          setReviews(res.data.reviews || []);
        }
      } catch {
        // silent fallback
      }
    };
    if (productId) loadReviews();
  }, [backend_url, productId, lastReviewEventAt]);

  const handleAdd = async (buyNow = false) => {
    if (!selectedSize) {
      toast.error("Please select an edition or dimension");
      return;
    }
    for (let i = 0; i < quantity; i++) {
      // eslint-disable-next-line no-await-in-loop
      await addToCart(product._id, selectedSize);
    }
    if (buyNow) {
      navigate("/place-order");
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error("Please sign in to publish a patron reflection");
      navigate("/login");
      return;
    }
    try {
      const res = await axios.post(
        `${backend_url}/api/store/reviews/add`,
        {
          productId: product._id,
          ...reviewForm,
        },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        setReviews((prev) => [res.data.review, ...prev]);
        setReviewForm({ rating: 5, title: "", comment: "" });
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (!product) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F5F0E5] text-[#694630]">
        <p className="font-editorial text-2xl">Retrieving artifact ledger...</p>
      </div>
    );
  }

  const isSaved = Array.isArray(wishlist) && wishlist.includes(product._id);
  const inStock = (product.stock ?? 10) > 0;

  return (
    <div className="bg-[#F5F0E5]">
      {/* Breadcrumb Strip */}
      <div className="border-b border-[#C8B394] bg-[#E9DDC7]/60">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-3 flex items-center gap-2 text-xs text-[#694630]">
          <Link to="/" className="hover:text-[#211A15]">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/collection" className="hover:text-[#211A15]">
            Collection
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#211A15] font-medium truncate">
            {product.name}
          </span>
        </div>
      </div>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Gallery Column */}
          <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-4">
            {product.image?.length > 1 && (
              <div className="flex sm:flex-col gap-3 sm:w-20 overflow-x-auto">
                {product.image.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`w-16 sm:w-full aspect-square border p-1 bg-[#E9DDC7] shrink-0 cursor-pointer transition-colors ${
                      activeImage === imgUrl
                        ? "border-[#38251B] ring-1 ring-[#AD8A50]"
                        : "border-[#C8B394]"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="flex-1 bg-[#E9DDC7] p-3 border border-[#896447] carved-frame">
              <div className="aspect-[4/5] overflow-hidden bg-[#F5F0E5]">
                <img
                  src={activeImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Editorial Product Details Column */}
          <div className="lg:col-span-6">
            <div className="flex items-center justify-between gap-4">
              <span className="font-crest text-[11px] tracking-[0.24em] uppercase text-[#896447]">
                {product.category} • {product.subCategory}
              </span>
              <span
                className={`px-2.5 py-1 text-[10px] font-crest tracking-[0.18em] uppercase border ${
                  inStock
                    ? "bg-[#E9DDC7] text-[#2D4A36] border-[#2D4A36]/40"
                    : "bg-[#E9DDC7] text-[#7A2E26] border-[#7A2E26]/40"
                }`}
              >
                {inStock ? `In Stock (${product.stock ?? 12})` : "Out of Stock"}
              </span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[2.7rem] font-medium leading-[1.12] text-[#211A15] mt-3">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mt-3">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, idx) => (
                  <Star
                    key={idx}
                    className="w-3.5 h-3.5 fill-[#AD8A50] text-[#AD8A50]"
                  />
                ))}
              </div>
              <span className="text-xs text-[#694630]">
                ({Math.max(reviews.length, 18)} Customer Reviews)
              </span>
            </div>

            {/* Price */}
            <div className="mt-6 pb-6 border-b border-[#C8B394] flex items-baseline gap-3">
              <span className="font-editorial text-4xl font-semibold text-[#38251B] tabular-nums">
                {currency}
                {getProductPrice(product, selectedSize).toLocaleString()}
              </span>
              <span className="text-xs text-[#896447]">
                Includes safe protective packaging
              </span>
            </div>

            <p className="mt-6 text-[15px] leading-relaxed text-[#4A2E22]">
              {product.description}
            </p>

            {/* Size / Edition Selector */}
            {Array.isArray(product.sizes) && product.sizes.length > 0 && (
              <div className="mt-7">
                <p className="font-crest text-[11px] tracking-[0.2em] uppercase text-[#38251B] mb-3">
                  Select Size / Variant
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map((item) => {
                    const sizePrice = getProductPrice(product, item);
                    const hasCustom =
                      product.sizePrices &&
                      Object.keys(product.sizePrices).length > 0;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSelectedSize(item)}
                        className={`px-4 py-2.5 text-xs font-medium tracking-[0.06em] border cursor-pointer transition-colors ${
                          selectedSize === item
                            ? "bg-[#38251B] text-[#F5F0E5] border-[#AD8A50]"
                            : "bg-[#E9DDC7] text-[#38251B] border-[#C8B394] hover:border-[#694630]"
                        }`}
                      >
                        <span>{item}</span>
                        {hasCustom && (
                          <span
                            className={`ml-2 text-[11px] tabular-nums ${
                              selectedSize === item
                                ? "text-[#AD8A50]"
                                : "text-[#694630]"
                            }`}
                          >
                            ({currency}
                            {sizePrice.toLocaleString()})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & Purchase Actions */}
            <div className="mt-7 flex flex-wrap items-stretch gap-3">
              <div className="flex items-center border border-[#694630] bg-[#E9DDC7]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-3.5 py-3 text-[#38251B] hover:bg-[#DFD0B5] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-semibold text-[#211A15] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="px-3.5 py-3 text-[#38251B] hover:bg-[#DFD0B5] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <WoodenButton
                variant="primary"
                size="lg"
                disabled={!inStock}
                onClick={() => handleAdd(false)}
                className="flex-1 min-w-[145px] sm:min-w-[170px]"
              >
                Add to Cart
              </WoodenButton>

              <WoodenButton
                variant="gold"
                size="lg"
                disabled={!inStock}
                onClick={() => handleAdd(true)}
                className="flex-1 sm:flex-initial min-w-[130px]"
              >
                Buy Now
              </WoodenButton>

              <button
                type="button"
                onClick={() => toggleWishlist(product._id)}
                aria-label="Toggle wishlist"
                className={`px-4 min-h-[48px] border flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                  isSaved
                    ? "bg-[#38251B] border-[#AD8A50] text-[#AD8A50]"
                    : "bg-[#E9DDC7] border-[#694630] text-[#38251B] hover:bg-[#DFD0B5]"
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${isSaved ? "fill-[#AD8A50]" : ""}`}
                />
              </button>
            </div>

            {/* Specifications Table */}
            <div className="mt-8 border border-[#C8B394] bg-[#E9DDC7]/70 p-5">
              <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#896447] mb-3">
                Product Details
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-xs">
                <div>
                  <dt className="text-[#896447] uppercase tracking-wider">
                    Material
                  </dt>
                  <dd className="text-[#211A15] font-medium mt-0.5">
                    {product.material ||
                      "Seasoned Sheesham Wood & Cast Antique Brass"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#896447] uppercase tracking-wider">
                    Made In
                  </dt>
                  <dd className="text-[#211A15] font-medium mt-0.5">
                    {product.origin || "Jaipur & Moradabad Guilds, India"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#896447] uppercase tracking-wider">
                    Dimensions
                  </dt>
                  <dd className="text-[#211A15] font-medium mt-0.5">
                    {product.dimensions || "12 x 8 x 5 inches"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#896447] uppercase tracking-wider">
                    Weight
                  </dt>
                  <dd className="text-[#211A15] font-medium mt-0.5">
                    {product.weight || "1.8 kg"}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Trust Badges */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#4A2E22]">
              <div className="flex items-center gap-2 border border-[#C8B394] px-3 py-2.5 bg-[#F5F0E5]">
                <ShieldCheck className="w-4 h-4 text-[#AD8A50] shrink-0" />
                <span>100% Handcrafted Guild Piece</span>
              </div>
              <div className="flex items-center gap-2 border border-[#C8B394] px-3 py-2.5 bg-[#F5F0E5]">
                <Truck className="w-4 h-4 text-[#AD8A50] shrink-0" />
                <span>COD & Insured Delivery</span>
              </div>
              <div className="flex items-center gap-2 border border-[#C8B394] px-3 py-2.5 bg-[#F5F0E5]">
                <RefreshCw className="w-4 h-4 text-[#AD8A50] shrink-0" />
                <span>7-Day Sacred Return Policy</span>
              </div>
            </div>
          </div>
        </div>

        {/* Craftsmanship & Reviews Tabs */}
        <div className="mt-16 border-t border-[#C8B394] pt-10">
          <div className="flex flex-wrap gap-2 border-b border-[#C8B394]">
            {[
              { id: "craft", label: "Description & Care" },
              { id: "shipping", label: "Shipping & Returns" },
              { id: "reviews", label: `Reviews (${reviews.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 text-xs font-crest tracking-[0.18em] uppercase border-t border-x -mb-px cursor-pointer transition-colors ${
                  activeTab === tab.id
                    ? "bg-[#38251B] text-[#F5F0E5] border-[#38251B]"
                    : "bg-[#E9DDC7] text-[#4A2E22] border-[#C8B394] hover:bg-[#DFD0B5]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="border border-t-0 border-[#C8B394] bg-[#F5F0E5] p-6 sm:p-8">
            {activeTab === "craft" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm leading-relaxed text-[#4A2E22]">
                <div>
                  <h3 className="font-editorial text-2xl text-[#211A15] mb-3">
                    Artisan Provenance & Finishing
                  </h3>
                  <p>
                    Each DivineKarts piece is individually turned, chiseled, or
                    lost-wax cast without automated assembly lines. Subtle
                    variations in wood grain and antique brass patina attest to
                    its authentic handmade origin.
                  </p>
                </div>
                <div>
                  <h3 className="font-editorial text-2xl text-[#211A15] mb-3">
                    Heirloom Care Ritual
                  </h3>
                  <p>
                    Dust timber surfaces gently with a dry cotton cloth and
                    nourish annually with pure beeswax polish. Unlacquered brass
                    accents develop a deeper royal patina over time and may be
                    burnished softly with a dry microfiber cloth.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "shipping" && (
              <div className="space-y-3 text-sm leading-relaxed text-[#4A2E22] max-w-3xl">
                <p>
                  All sacred sculptures, lamps, and altar stands are inspected by
                  our Jaipur master curator before dispatch inside multi-layered
                  moisture-barrier wrapping and reinforced timber-grade
                  corrugated crates.
                </p>
                <p>
                  Orders are eligible for cancellation prior to dispatch and
                  covered by our 7-day return & exchange policy from the date of
                  order placement via your Patron Orders dashboard.
                </p>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-4">
                  {reviews.length === 0 ? (
                    <p className="text-sm text-[#694630]">
                      Be the first patron to share a reflection on this sacred
                      creation.
                    </p>
                  ) : (
                    reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="border border-[#C8B394] bg-[#E9DDC7]/50 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-sm text-[#211A15]">
                            {rev.user_name}
                          </p>
                          <div className="flex gap-0.5">
                            {[...Array(rev.rating || 5)].map((_, idx) => (
                              <Star
                                key={idx}
                                className="w-3 h-3 fill-[#AD8A50] text-[#AD8A50]"
                              />
                            ))}
                          </div>
                        </div>
                        {rev.title && (
                          <p className="font-editorial text-lg text-[#38251B] mt-1">
                            {rev.title}
                          </p>
                        )}
                        <p className="text-sm text-[#4A2E22] mt-1">
                          {rev.comment}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={handleReviewSubmit}
                  className="lg:col-span-5 border border-[#C8B394] bg-[#E9DDC7] p-5 space-y-4"
                >
                  <p className="font-crest text-xs tracking-[0.2em] uppercase text-[#38251B]">
                    Write a Review
                  </p>
                  <div>
                    <label className="block text-xs text-[#694630] mb-1">
                      Rating
                    </label>
                    <RoyalSelect
                      value={reviewForm.rating}
                      onChange={(val) =>
                        setReviewForm((p) => ({ ...p, rating: Number(val) }))
                      }
                      className="w-full"
                      options={[
                        { value: 5, label: "5 Stars — Excellent" },
                        { value: 4, label: "4 Stars — Very Good" },
                        { value: 3, label: "3 Stars — Good" },
                      ]}
                    />
                  </div>
                  <input
                    type="text"
                    value={reviewForm.title}
                    onChange={(e) =>
                      setReviewForm((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="Review title"
                    className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    value={reviewForm.comment}
                    onChange={(e) =>
                      setReviewForm((p) => ({ ...p, comment: e.target.value }))
                    }
                    placeholder="Share your experience with this product..."
                    className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm h-24 resize-none"
                  />
                  <WoodenButton type="submit" variant="primary" size="md">
                    Submit Review
                  </WoodenButton>
                </form>
              </div>
            )}
          </div>
        </div>

        <RelatedProducts
          category={product.category}
          subCategory={product.subCategory}
          currentId={product._id}
        />
      </div>
    </div>
  );
};

export default Product;
