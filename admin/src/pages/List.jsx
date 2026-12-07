import axios from "axios";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Search, Pencil, Trash2, X } from "lucide-react";
import { backendUrl, currency } from "../App";
import RoyalSelect from "../components/RoyalSelect";
import { useLiveSync } from "../hooks/useLiveSync";

const List = ({ token }) => {
  const [list, setList] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [editingItem, setEditingItem] = useState(null);

  const fetchList = useCallback(async () => {
    try {
      const res = await axios.get(backendUrl + "/api/product/list", {
        headers: { token },
      });
      if (res.data.success) {
        setList(res.data.products || []);
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }, [token]);

  const removeProduct = async (id) => {
    try {
      const res = await axios.post(
        backendUrl + "/api/product/remove",
        { id },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        await fetchList();
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        backendUrl + "/api/product/update",
        {
          id: editingItem._id,
          name: editingItem.name,
          price: editingItem.price,
          stock: editingItem.stock,
          category: editingItem.category,
          subCategory: editingItem.subCategory,
          sizes: editingItem.sizes,
          sizePrices: editingItem.sizePrices || {},
          bestseller: editingItem.bestseller,
          description: editingItem.description,
        },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success("Artifact updated");
        setEditingItem(null);
        await fetchList();
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  useLiveSync(
    {
      products_changed: fetchList,
      orders_changed: fetchList,
    },
    fetchList
  );

  const categories = useMemo(
    () => ["ALL", ...Array.from(new Set(list.map((i) => i.category).filter(Boolean)))],
    [list]
  );

  const filteredList = useMemo(() => {
    return list.filter((item) => {
      const matchesCat =
        categoryFilter === "ALL" || item.category === categoryFilter;
      const matchesSearch =
        !searchTerm.trim() ||
        item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [list, categoryFilter, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C8B394] pb-4">
        <div>
          <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#896447]">
            Vault Inventory
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#211A15] mt-1">
            Artifacts & <span className="italic text-[#694630]">Stock</span>
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2 bg-[#F5F0E5] border border-[#896447] px-3 py-2 w-full sm:w-auto">
            <Search className="w-4 h-4 text-[#896447] shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search artifacts..."
              className="bg-transparent text-xs outline-none w-full sm:w-44"
            />
          </div>
          <RoyalSelect
            value={categoryFilter}
            onChange={(val) => setCategoryFilter(val)}
            options={categories.map((c) => ({
              value: c,
              label: c === "ALL" ? "All Galleries" : c,
            }))}
            size="sm"
            className="w-full sm:w-auto sm:min-w-[180px]"
          />
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filteredList.length === 0 ? (
          <div className="bg-[#F5F0E5] border border-[#C8B394] p-8 text-center text-xs text-[#694630]">
            No artifacts found in the vault.
          </div>
        ) : (
          filteredList.map((item) => {
            const stockCount = item.stock ?? 25;
            return (
              <div
                key={item._id}
                className="bg-[#F5F0E5] border border-[#C8B394] p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <img
                    className="w-16 h-20 object-cover border border-[#C8B394] bg-[#E9DDC7] shrink-0"
                    src={item.image?.[0]}
                    alt={item.name}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-editorial text-xl text-[#211A15] leading-snug">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#896447] mt-0.5">
                      {item.category} • {item.subCategory}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="text-sm font-semibold text-[#38251B] tabular-nums">
                        {currency}
                        {Number(item.price).toLocaleString()}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-crest uppercase border ${
                          stockCount <= 10
                            ? "bg-[#E9DDC7] text-[#8B6220] border-[#AD8A50]"
                            : "bg-[#E9DDC7]/50 text-[#2D4A36] border-[#C8B394]"
                        }`}
                      >
                        {stockCount} units
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E9DDC7]">
                  <button
                    type="button"
                    onClick={() => setEditingItem({ ...item })}
                    className="px-3 py-1.5 border border-[#C8B394] bg-[#E9DDC7] text-xs font-medium text-[#38251B] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        window.confirm(
                          "Are you sure you want to remove this artifact from the catalogue?"
                        )
                      ) {
                        removeProduct(item._id);
                      }
                    }}
                    className="px-3 py-1.5 border border-[#C8B394] bg-[#E9DDC7] text-xs font-medium text-[#7A2E26] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-[#F5F0E5] border border-[#C8B394] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#E9DDC7] border-b border-[#C8B394] font-crest uppercase tracking-[0.15em] text-[#4A2E22]">
            <tr>
              <th className="py-3.5 px-4">Artifact</th>
              <th className="py-3.5 px-4">Gallery</th>
              <th className="py-3.5 px-4">Price</th>
              <th className="py-3.5 px-4">Vault Stock</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9DDC7]">
            {filteredList.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[#694630]">
                  No artifacts found in the vault.
                </td>
              </tr>
            ) : (
              filteredList.map((item) => {
                const stockCount = item.stock ?? 25;
                return (
                  <tr key={item._id} className="hover:bg-[#E9DDC7]/35">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          className="w-12 h-14 object-cover border border-[#C8B394] bg-[#E9DDC7] shrink-0"
                          src={item.image?.[0]}
                          alt={item.name}
                        />
                        <div>
                          <p className="font-editorial text-lg text-[#211A15]">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#896447]">
                            {item.subCategory}
                            {item.bestseller ? " • Patron Favorite" : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#4A2E22]">{item.category}</td>
                    <td className="py-3 px-4 font-semibold text-[#38251B] tabular-nums">
                      {currency}
                      {Number(item.price).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-1 text-[10px] font-crest uppercase tracking-[0.12em] border ${
                          stockCount <= 10
                            ? "bg-[#E9DDC7] text-[#8B6220] border-[#AD8A50]"
                            : "bg-[#E9DDC7]/50 text-[#2D4A36] border-[#C8B394]"
                        }`}
                      >
                        {stockCount} units
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingItem({ ...item })}
                          aria-label="Edit artifact"
                          className="p-2 border border-[#C8B394] bg-[#E9DDC7] hover:border-[#38251B] text-[#38251B] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                "Are you sure you want to remove this artifact from the catalogue?"
                              )
                            ) {
                              removeProduct(item._id);
                            }
                          }}
                          aria-label="Remove artifact"
                          className="p-2 border border-[#C8B394] bg-[#E9DDC7] hover:border-[#7A2E26] text-[#7A2E26] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 bg-[#211A15]/70 flex items-center justify-center z-50 p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-[#F5F0E5] border border-[#694630] carved-frame p-6 sm:p-8 max-w-lg w-full space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#C8B394] pb-3">
              <h2 className="font-editorial text-2xl text-[#211A15]">
                Update Artifact Details
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1 text-[#694630] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-crest uppercase tracking-[0.16em] text-[#4A2E22] mb-1">
                Name
              </label>
              <input
                type="text"
                value={editingItem.name}
                onChange={(e) =>
                  setEditingItem((p) => ({ ...p, name: e.target.value }))
                }
                className="w-full bg-[#E9DDC7]/50 border border-[#896447] px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-crest uppercase tracking-[0.16em] text-[#4A2E22] mb-1">
                  Price
                </label>
                <input
                  type="number"
                  value={editingItem.price}
                  onChange={(e) =>
                    setEditingItem((p) => ({ ...p, price: e.target.value }))
                  }
                  className="w-full bg-[#E9DDC7]/50 border border-[#896447] px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-crest uppercase tracking-[0.16em] text-[#4A2E22] mb-1">
                  Vault Stock
                </label>
                <input
                  type="number"
                  value={editingItem.stock ?? 25}
                  onChange={(e) =>
                    setEditingItem((p) => ({ ...p, stock: e.target.value }))
                  }
                  className="w-full bg-[#E9DDC7]/50 border border-[#896447] px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            {Array.isArray(editingItem.sizes) && editingItem.sizes.length > 0 && (
              <div>
                <label className="block text-[10px] font-crest uppercase tracking-[0.16em] text-[#4A2E22] mb-1.5">
                  Price by Size (optional)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {editingItem.sizes.map((sz) => (
                    <div
                      key={sz}
                      className="flex items-center justify-between gap-2 bg-[#E9DDC7]/45 border border-[#C8B394] px-2.5 py-1.5 text-xs"
                    >
                      <span className="truncate text-[#38251B]">{sz}</span>
                      <input
                        type="number"
                        min="1"
                        placeholder={String(editingItem.price)}
                        value={editingItem.sizePrices?.[sz] ?? ""}
                        onChange={(e) =>
                          setEditingItem((p) => ({
                            ...p,
                            sizePrices: {
                              ...(p.sizePrices || {}),
                              [sz]: e.target.value,
                            },
                          }))
                        }
                        className="w-20 bg-[#F5F0E5] border border-[#896447] px-2 py-1 text-xs text-right"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-crest uppercase tracking-[0.16em] text-[#4A2E22] mb-1">
                Description
              </label>
              <textarea
                value={editingItem.description}
                onChange={(e) =>
                  setEditingItem((p) => ({ ...p, description: e.target.value }))
                }
                className="w-full bg-[#E9DDC7]/50 border border-[#896447] px-3 py-2 text-sm h-24 resize-none"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingItem.bestseller)}
                onChange={(e) =>
                  setEditingItem((p) => ({
                    ...p,
                    bestseller: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-[#38251B]"
              />
              <span>Mark as Patron Favorite (Bestseller)</span>
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="btn-parchment px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-wooden wood-grain-walnut px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default List;
