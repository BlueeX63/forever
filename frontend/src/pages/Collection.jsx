import React, { useContext, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X, Search } from "lucide-react";
import { shopContext } from "../context/ShopContext";
import ProductCard from "../components/ui/ProductCard";
import WoodenButton from "../components/ui/WoodenButton";
import RoyalSelect from "../components/ui/RoyalSelect";
import { RoyalPageHeader } from "../components/ui/DivineCrest";

const Collection = () => {
  const { products, search, setSearch, showSearch, setShowSearch, currency } =
    useContext(shopContext);
  const [searchParams] = useSearchParams();

  const [showFilter, setShowFilter] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedSubCategories, setSelectedSubCategories] = useState([]);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [maxPrice, setMaxPrice] = useState("");
  const [sortType, setSortType] = useState("relevant");

  // Sync URL ?category= parameter if navigated from Curated Collections or Footer
  useEffect(() => {
    const paramCat = searchParams.get("category");
    if (paramCat) {
      setSelectedCategories([paramCat]);
    }
  }, [searchParams]);

  // Dynamically derive available categories & sub-categories from loaded products + core spiritual categories
  const availableCategories = useMemo(() => {
    const base = [
      "Sacred Sculptures",
      "Wooden Heritage",
      "Sacred Lamps",
      "Incense & Rituals",
      "Mandir Architecture",
    ];
    const fromDb = products.map((p) => p.category).filter(Boolean);
    return Array.from(new Set([...fromDb, ...base]));
  }, [products]);

  const availableSubCategories = useMemo(() => {
    const fromDb = products.map((p) => p.subCategory).filter(Boolean);
    return Array.from(
      new Set([
        ...fromDb,
        "Wood & Brass",
        "Meditation Vessels",
        "Altar Centerpieces",
        "Cast Brass & Bronze",
      ])
    );
  }, [products]);

  const toggleItem = (value, list, setList) => {
    if (list.includes(value)) {
      setList(list.filter((item) => item !== value));
    } else {
      setList([...list, value]);
    }
  };

  const filteredProducts = useMemo(() => {
    let list = products.slice();

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter(
        (item) =>
          item.name?.toLowerCase().includes(q) ||
          item.category?.toLowerCase().includes(q) ||
          item.subCategory?.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q)
      );
    }

    if (selectedCategories.length > 0) {
      list = list.filter((item) => selectedCategories.includes(item.category));
    }

    if (selectedSubCategories.length > 0) {
      list = list.filter((item) =>
        selectedSubCategories.includes(item.subCategory)
      );
    }

    if (onlyInStock) {
      list = list.filter((item) => (item.stock ?? 10) > 0);
    }

    if (maxPrice !== "" && !Number.isNaN(Number(maxPrice))) {
      list = list.filter((item) => Number(item.price) <= Number(maxPrice));
    }

    if (sortType === "low-high") {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortType === "high-low") {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortType === "bestseller") {
      list.sort((a, b) => Number(b.bestseller) - Number(a.bestseller));
    }

    return list;
  }, [
    products,
    search,
    selectedCategories,
    selectedSubCategories,
    onlyInStock,
    maxPrice,
    sortType,
  ]);

  const resetFilters = () => {
    setSelectedCategories([]);
    setSelectedSubCategories([]);
    setOnlyInStock(false);
    setMaxPrice("");
    setSearch("");
    setSortType("relevant");
  };

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedSubCategories.length > 0 ||
    onlyInStock ||
    maxPrice !== "" ||
    search.trim() !== "";

  return (
    <div className="bg-[#F5F0E5] min-h-[80vh]">
      <RoyalPageHeader
        eyebrow="Shop All"
        title="All"
        highlight="Products"
        subtitle="Browse handcrafted wooden altar frames, brass lamps, incense holders, and spiritual decor."
      />

      {/* Utility Strip */}
      <div className="parchment-texture border-b border-[#C8B394] py-4">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="font-crest text-[11px] tracking-[0.2em] uppercase text-[#694630]">
            Showing {filteredProducts.length} Products
          </p>
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {!showSearch && (
              <button
                type="button"
                onClick={() => setShowSearch(true)}
                className="flex items-center justify-center gap-2 bg-[#F5F0E5] border border-[#694630] px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#38251B] hover:bg-[#E9DDC7] cursor-pointer w-full sm:w-auto"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search Catalogue</span>
              </button>
            )}
            <RoyalSelect
              value={sortType}
              onChange={(val) => setSortType(val)}
              ariaLabel="Sort collection"
              size="sm"
              className="w-full sm:w-auto sm:min-w-[205px]"
              options={[
                { value: "relevant", label: "Sort: Curated Order" },
                { value: "bestseller", label: "Sort: Patron Favorites" },
                { value: "low-high", label: "Price: Low to High" },
                { value: "high-low", label: "Price: High to Low" },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-10 flex flex-col lg:flex-row gap-10">
        {/* Filter Sidebar */}
        <aside className="lg:w-72 shrink-0">
          <div className="flex items-center justify-between lg:hidden mb-4">
            <button
              type="button"
              onClick={() => setShowFilter((prev) => !prev)}
              className="flex items-center gap-2 bg-[#38251B] text-[#F5F0E5] border border-[#AD8A50] px-4 py-2.5 text-xs uppercase tracking-[0.18em] cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#AD8A50]" />
              <span>{showFilter ? "Hide Filters" : "Refine Collection"}</span>
            </button>
            <span className="text-xs text-[#694630]">
              {filteredProducts.length} Artifacts
            </span>
          </div>

          <div
            className={`${
              showFilter ? "block" : "hidden"
            } lg:block space-y-6 bg-[#E9DDC7] border border-[#C8B394] carved-frame p-6`}
          >
            <div className="flex items-center justify-between border-b border-[#C8B394] pb-3">
              <span className="font-crest text-xs tracking-[0.22em] uppercase text-[#38251B]">
                Filters
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[11px] text-[#7A2E26] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  Clear
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div>
              <p className="font-crest text-[11px] tracking-[0.2em] uppercase text-[#694630] mb-3">
                Category
              </p>
              <div className="flex flex-col gap-2.5">
                {availableCategories.map((cat) => (
                  <label
                    key={cat}
                    className="flex items-center gap-2.5 text-sm text-[#211A15] cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat)}
                      onChange={() =>
                        toggleItem(
                          cat,
                          selectedCategories,
                          setSelectedCategories
                        )
                      }
                      className="w-4 h-4 accent-[#38251B] cursor-pointer"
                    />
                    <span>{cat}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="h-px bg-[#C8B394]" />

            {/* Craft Type Filter */}
            <div>
              <p className="font-crest text-[11px] tracking-[0.2em] uppercase text-[#694630] mb-3">
                Material Type
              </p>
              <div className="flex flex-col gap-2.5">
                {availableSubCategories.map((sub) => (
                  <label
                    key={sub}
                    className="flex items-center gap-2.5 text-sm text-[#211A15] cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={selectedSubCategories.includes(sub)}
                      onChange={() =>
                        toggleItem(
                          sub,
                          selectedSubCategories,
                          setSelectedSubCategories
                        )
                      }
                      className="w-4 h-4 accent-[#38251B] cursor-pointer"
                    />
                    <span>{sub}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="h-px bg-[#C8B394]" />

            {/* Price Ceiling */}
            <div>
              <p className="font-crest text-[11px] tracking-[0.2em] uppercase text-[#694630] mb-2">
                Max Price ({currency})
              </p>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="e.g. 300"
                className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm text-[#211A15] outline-none"
              />
            </div>

            {/* Availability */}
            <label className="flex items-center gap-2.5 text-sm text-[#211A15] cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="w-4 h-4 accent-[#38251B] cursor-pointer"
              />
              <span>In Stock Only</span>
            </label>
          </div>
        </aside>

        {/* Product Catalogue Grid */}
        <div className="flex-1">
          <div className="flex items-center justify-between border-b border-[#C8B394] pb-3 mb-6">
            <p className="text-xs uppercase tracking-[0.18em] text-[#694630]">
              Showing{" "}
              <span className="font-semibold text-[#211A15]">
                {filteredProducts.length}
              </span>{" "}
              Products
            </p>
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2">
                {selectedCategories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() =>
                      toggleItem(
                        c,
                        selectedCategories,
                        setSelectedCategories
                      )
                    }
                    className="inline-flex items-center gap-1.5 bg-[#38251B] text-[#E9DDC7] px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] cursor-pointer"
                  >
                    <span>{c}</span>
                    <X className="w-3 h-3 text-[#AD8A50]" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="border border-[#C8B394] bg-[#E9DDC7] p-12 text-center">
              <p className="font-editorial text-2xl text-[#211A15]">
                {products.length === 0
                  ? "No products available in store yet"
                  : "No products match your filters"}
              </p>
              <p className="text-sm text-[#694630] mt-2">
                {products.length === 0
                  ? "Please add products from the Admin Panel to display them here."
                  : "Try clearing a category filter or increasing your max price."}
              </p>
              {hasActiveFilters && (
                <div className="mt-6">
                  <WoodenButton variant="primary" onClick={resetFilters}>
                    Reset Filters
                  </WoodenButton>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product, idx) => (
                <ProductCard key={product._id} product={product} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Collection;
