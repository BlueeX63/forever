import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Layers, PlusSquare } from "lucide-react";
import { backendUrl, currency } from "../App";
import { useLiveSync } from "../hooks/useLiveSync";

const Categories = ({ token }) => {
  const [products, setProducts] = useState([]);

  const load = useCallback(async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/product/list`, {
        headers: { token },
      });
      if (res.data.success) setProducts(res.data.products || []);
    } catch {
      // ignore
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  useLiveSync({ products_changed: load }, load);

  const categoryStats = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      const cat = p.category || "Uncategorized";
      if (!map[cat]) {
        map[cat] = {
          name: cat,
          count: 0,
          totalStock: 0,
          totalValue: 0,
          mediums: new Set(),
        };
      }
      map[cat].count += 1;
      map[cat].totalStock += Number(p.stock ?? 25);
      map[cat].totalValue += Number(p.price || 0) * Number(p.stock ?? 25);
      if (p.subCategory) map[cat].mediums.add(p.subCategory);
    });
    return Object.values(map);
  }, [products]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C8B394] pb-4">
        <div>
          <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#896447]">
            Taxonomy & Craft Galleries
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#211A15] mt-1">
            Sacred <span className="italic text-[#694630]">Categories</span>
          </h1>
        </div>

        <Link
          to="/add"
          className="inline-flex items-center gap-2 btn-wooden wood-grain-walnut px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
        >
          <PlusSquare className="w-4 h-4 text-[#AD8A50]" />
          <span>New Artifact</span>
        </Link>
      </div>

      {categoryStats.length === 0 ? (
        <div className="border border-[#C8B394] bg-[#E9DDC7] p-10 text-center text-sm text-[#694630]">
          Categories will populate automatically from your registered artifacts.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categoryStats.map((cat) => (
            <div
              key={cat.name}
              className="bg-[#E9DDC7] border border-[#896447] carved-frame p-6 space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#896447]">
                    Gallery Discipline
                  </p>
                  <h2 className="font-editorial text-2xl font-medium text-[#211A15] mt-0.5">
                    {cat.name}
                  </h2>
                </div>
                <div className="w-9 h-9 bg-[#38251B] border border-[#AD8A50] flex items-center justify-center">
                  <Layers className="w-4 h-4 text-[#AD8A50]" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs border-y border-[#C8B394] py-3">
                <div>
                  <p className="text-[#694630]">Unique Pieces</p>
                  <p className="font-semibold text-base text-[#211A15] tabular-nums">
                    {cat.count}
                  </p>
                </div>
                <div>
                  <p className="text-[#694630]">Vault Units</p>
                  <p className="font-semibold text-base text-[#211A15] tabular-nums">
                    {cat.totalStock}
                  </p>
                </div>
              </div>

              <div className="text-xs text-[#4A2E22]">
                <p className="text-[10px] font-crest uppercase tracking-[0.16em] text-[#896447] mb-1">
                  Craft Mediums
                </p>
                <p>{Array.from(cat.mediums).join(", ") || "Mixed Heritage"}</p>
              </div>

              <p className="text-xs text-[#694630]">
                Vault Valuation:{" "}
                <span className="font-semibold text-[#38251B] tabular-nums">
                  {currency}
                  {cat.totalValue.toLocaleString()}
                </span>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Categories;
