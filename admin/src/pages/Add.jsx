import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Upload, Plus } from "lucide-react";
import { backendUrl } from "../App";
import RoyalSelect from "../components/RoyalSelect";

const SPIRITUAL_CATEGORIES = [
  "Sacred Sculptures",
  "Wooden Heritage",
  "Sacred Lamps",
  "Incense & Rituals",
  "Mandir Architecture",
];

const CRAFT_MEDIUMS = [
  "Wood & Brass",
  "Meditation Vessels",
  "Altar Centerpieces",
  "Cast Brass & Bronze",
  "Temple Brassware",
  "Carved Doors & Arches",
];

const EDITION_PRESETS = [
  "Standard (12 in)",
  "Classic (14 in)",
  "Grand (18 in)",
  "Palace Edition (24 in)",
  "9 inches",
  "12 inches",
  "Pair",
];

const Add = ({ token }) => {
  const [image1, setImage1] = useState(false);
  const [image2, setImage2] = useState(false);
  const [image3, setImage3] = useState(false);
  const [image4, setImage4] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Wooden Heritage");
  const [subCategory, setSubCategory] = useState("Altar Centerpieces");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("15");
  const [material, setMaterial] = useState(
    "Seasoned Sheesham Wood & Cast Antique Brass"
  );
  const [dimensions, setDimensions] = useState("14 x 9 x 4.5 inches");
  const [weight, setWeight] = useState("2.1 kg");
  const [origin, setOrigin] = useState("Roorkee Workshop, Uttarakhand, India");
  const [sizes, setSizes] = useState(["Classic (14 in)"]);
  const [useSizePricing, setUseSizePricing] = useState(false);
  const [sizePrices, setSizePrices] = useState({});
  const [customSize, setCustomSize] = useState("");
  const [bestseller, setBestseller] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const toggleSize = (label) => {
    setSizes((prev) => {
      if (prev.includes(label)) {
        setSizePrices((sp) => {
          const next = { ...sp };
          delete next[label];
          return next;
        });
        return prev.filter((s) => s !== label);
      }
      return [...prev, label];
    });
  };

  const addCustomSize = () => {
    const clean = customSize.trim();
    if (!clean) return;
    if (!sizes.includes(clean)) setSizes((prev) => [...prev, clean]);
    setCustomSize("");
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (sizes.length === 0) {
      toast.error("Select at least one dimension or size");
      return;
    }

    const cleanedSizePrices = {};
    if (useSizePricing) {
      for (const s of sizes) {
        const val = Number(sizePrices[s] || price);
        if (!val || val <= 0) {
          toast.error(`Please enter a valid price for size "${s}"`);
          return;
        }
        cleanedSizePrices[s] = val;
      }
    }

    const effectivePrice =
      Number(price) > 0
        ? Number(price)
        : useSizePricing
        ? Math.min(...Object.values(cleanedSizePrices))
        : 0;

    if (!effectivePrice || effectivePrice <= 0) {
      toast.error("Please enter a valid product price");
      return;
    }

    setSubmitting(true);
    try {
      const compressImageFile = (file) => {
        if (!file || !file.type?.startsWith("image/") || file.size < 250 * 1024) {
          return Promise.resolve(file);
        }
        return new Promise((resolve) => {
          const img = new Image();
          const url = URL.createObjectURL(file);
          img.onload = () => {
            URL.revokeObjectURL(url);
            const maxDim = 1400;
            let { width, height } = img;
            if (width > maxDim || height > maxDim) {
              if (width >= height) {
                height = Math.round((height * maxDim) / width);
                width = maxDim;
              } else {
                width = Math.round((width * maxDim) / height);
                height = maxDim;
              }
            }
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, width, height);
            canvas.toBlob(
              (blob) => {
                if (!blob) return resolve(file);
                const baseName = file.name.replace(/\.[^.]+$/, "");
                resolve(
                  new File([blob], `${baseName}.webp`, { type: "image/webp" })
                );
              },
              "image/webp",
              0.84
            );
          };
          img.onerror = () => {
            URL.revokeObjectURL(url);
            resolve(file);
          };
          img.src = url;
        });
      };

      const [c1, c2, c3, c4] = await Promise.all([
        compressImageFile(image1),
        compressImageFile(image2),
        compressImageFile(image3),
        compressImageFile(image4),
      ]);

      const formData = new FormData();
      if (c1) formData.append("image1", c1);
      if (c2) formData.append("image2", c2);
      if (c3) formData.append("image3", c3);
      if (c4) formData.append("image4", c4);

      formData.append("name", name);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("subCategory", subCategory);
      formData.append("price", String(effectivePrice));
      formData.append("stock", stock);
      formData.append("material", material);
      formData.append("dimensions", dimensions);
      formData.append("weight", weight);
      formData.append("origin", origin);
      formData.append("sizes", JSON.stringify(sizes));
      if (useSizePricing) {
        formData.append("sizePrices", JSON.stringify(cleanedSizePrices));
      }
      formData.append("bestseller", bestseller);

      const res = await axios.post(backendUrl + "/api/product/add", formData, {
        headers: { token },
      });

      if (res.data.success) {
        toast.success(res.data.message);
        setName("");
        setDescription("");
        setPrice("");
        setStock("15");
        setSizePrices({});
        setUseSizePricing(false);
        setImage1(false);
        setImage2(false);
        setImage3(false);
        setImage4(false);
        setBestseller(false);
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const imageSlots = [
    { id: "image1", file: image1, setter: setImage1 },
    { id: "image2", file: image2, setter: setImage2 },
    { id: "image3", file: image3, setter: setImage3 },
    { id: "image4", file: image4, setter: setImage4 },
  ];

  return (
    <div className="max-w-4xl space-y-6">
      <div className="border-b border-[#C8B394] pb-4">
        <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#896447]">
          Catalogue Registration
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#211A15] mt-1">
          Commission New <span className="italic text-[#694630]">Artifact</span>
        </h1>
      </div>

      <form
        onSubmit={submitHandler}
        className="bg-[#E9DDC7]/60 border border-[#896447] carved-frame p-6 sm:p-8 space-y-6"
      >
        {/* Image Upload Slots */}
        <div>
          <p className="font-crest text-[11px] tracking-[0.18em] uppercase text-[#4A2E22] mb-3">
            Artifact Photography (Up to 4 Views)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {imageSlots.map((slot, idx) => (
              <label
                key={slot.id}
                htmlFor={slot.id}
                className="aspect-[4/5] border border-dashed border-[#694630] bg-[#F5F0E5] flex flex-col items-center justify-center cursor-pointer overflow-hidden hover:border-[#38251B] transition-colors"
              >
                {slot.file ? (
                  <img
                    src={URL.createObjectURL(slot.file)}
                    alt={`Upload preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-3">
                    <Upload className="w-5 h-5 text-[#AD8A50] mx-auto mb-1.5" />
                    <span className="text-[11px] text-[#694630]">
                      View {idx + 1}
                    </span>
                  </div>
                )}
                <input
                  type="file"
                  id={slot.id}
                  hidden
                  accept="image/*"
                  onChange={(e) => slot.setter(e.target.files[0])}
                />
              </label>
            ))}
          </div>
        </div>

        {/* Name & Description */}
        <div className="space-y-4">
          <div>
            <label className="block font-crest text-[10px] tracking-[0.18em] uppercase text-[#4A2E22] mb-1.5">
              Artifact Title *
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              type="text"
              placeholder="e.g. Royal Walnut Carved Om Altar Frame"
              required
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3.5 py-2.5 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block font-crest text-[10px] tracking-[0.18em] uppercase text-[#4A2E22] mb-1.5">
              Editorial Description & Provenance *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the carving lineage, material finish, and spiritual sanctuary setting..."
              required
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3.5 py-2.5 text-sm h-28 resize-none outline-none"
            />
          </div>
        </div>

        {/* Category, Medium, Price, Stock */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block font-crest text-[10px] tracking-[0.18em] uppercase text-[#4A2E22] mb-1.5">
              Gallery Category
            </label>
            <RoyalSelect
              value={category}
              onChange={(val) => setCategory(val)}
              options={SPIRITUAL_CATEGORIES}
              className="w-full"
            />
          </div>

          <div>
            <label className="block font-crest text-[10px] tracking-[0.18em] uppercase text-[#4A2E22] mb-1.5">
              Craft Medium
            </label>
            <RoyalSelect
              value={subCategory}
              onChange={(val) => setSubCategory(val)}
              options={CRAFT_MEDIUMS}
              className="w-full"
            />
          </div>

          <div>
            <label className="block font-crest text-[10px] tracking-[0.18em] uppercase text-[#4A2E22] mb-1.5">
              {useSizePricing ? "Base Price (optional)" : "Price *"}
            </label>
            <input
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              type="number"
              min="1"
              placeholder="240"
              required={!useSizePricing}
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2.5 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block font-crest text-[10px] tracking-[0.18em] uppercase text-[#4A2E22] mb-1.5">
              Vault Stock
            </label>
            <input
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              type="number"
              min="0"
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2.5 text-sm outline-none"
            />
          </div>
        </div>

        {/* Specifications */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-crest text-[10px] tracking-[0.18em] uppercase text-[#4A2E22] mb-1.5">
              Material Composition
            </label>
            <input
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              type="text"
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block font-crest text-[10px] tracking-[0.18em] uppercase text-[#4A2E22] mb-1.5">
              Guild Origin
            </label>
            <input
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              type="text"
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block font-crest text-[10px] tracking-[0.18em] uppercase text-[#4A2E22] mb-1.5">
              Dimensions
            </label>
            <input
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              type="text"
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block font-crest text-[10px] tracking-[0.18em] uppercase text-[#4A2E22] mb-1.5">
              Weight
            </label>
            <input
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              type="text"
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm outline-none"
            />
          </div>
        </div>

        {/* Editions / Dimensions */}
        <div>
          <p className="font-crest text-[10px] tracking-[0.18em] uppercase text-[#4A2E22] mb-2.5">
            Available Editions & Dimensions
          </p>
          <div className="flex flex-wrap gap-2 mb-3">
            {Array.from(new Set([...EDITION_PRESETS, ...sizes])).map((label) => {
              const selected = sizes.includes(label);
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => toggleSize(label)}
                  className={`px-3 py-1.5 text-xs border cursor-pointer transition-colors ${
                    selected
                      ? "bg-[#38251B] text-[#F5F0E5] border-[#AD8A50]"
                      : "bg-[#F5F0E5] text-[#4A2E22] border-[#C8B394]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2 max-w-sm">
            <input
              type="text"
              value={customSize}
              onChange={(e) => setCustomSize(e.target.value)}
              placeholder="Add custom size (e.g. 18 inches)"
              className="flex-1 bg-[#F5F0E5] border border-[#896447] px-3 py-1.5 text-xs outline-none"
            />
            <button
              type="button"
              onClick={addCustomSize}
              className="btn-parchment px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>

          <div className="mt-4 pt-4 border-t border-[#C8B394]">
            <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#211A15] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useSizePricing}
                onChange={(e) => setUseSizePricing(e.target.checked)}
                className="w-4 h-4 accent-[#38251B]"
              />
              <span>Set different price for each selected size</span>
            </label>

            {useSizePricing && sizes.length > 0 && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {sizes.map((sizeLabel) => (
                  <div
                    key={sizeLabel}
                    className="flex items-center justify-between gap-2 bg-[#F5F0E5] border border-[#896447] px-3 py-2"
                  >
                    <span className="text-xs font-medium text-[#38251B] truncate">
                      {sizeLabel}
                    </span>
                    <input
                      type="number"
                      min="1"
                      required
                      value={sizePrices[sizeLabel] ?? ""}
                      onChange={(e) =>
                        setSizePrices((prev) => ({
                          ...prev,
                          [sizeLabel]: e.target.value,
                        }))
                      }
                      placeholder={price ? `₹${price}` : "Price"}
                      className="w-24 bg-[#E9DDC7]/50 border border-[#C8B394] px-2 py-1 text-xs text-right outline-none focus:border-[#38251B]"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bestseller Flag */}
        <label className="inline-flex items-center gap-2.5 text-sm text-[#211A15] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={bestseller}
            onChange={() => setBestseller((prev) => !prev)}
            className="w-4 h-4 accent-[#38251B]"
          />
          <span>Feature in Patron Favorites (Bestsellers)</span>
        </label>

        <div>
          <button
            type="submit"
            disabled={submitting}
            className="btn-wooden wood-grain-walnut px-8 py-3 text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer"
          >
            {submitting ? "Uploading & Publishing..." : "Publish to Catalogue"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Add;
