import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Users, Search } from "lucide-react";
import { backendUrl, currency } from "../App";
import { useLiveSync } from "../hooks/useLiveSync";

const Customers = ({ token }) => {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const [cRes, oRes] = await Promise.all([
        axios.post(`${backendUrl}/api/user/list`, {}, { headers: { token } }),
        axios.post(`${backendUrl}/api/order/list`, {}, { headers: { token } }),
      ]);
      if (cRes.data.success) setCustomers(cRes.data.customers || []);
      if (oRes.data.success) setOrders(oRes.data.orders || []);
    } catch (err) {
      toast.error(err.message);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  useLiveSync(
    {
      customers_changed: load,
      orders_changed: load,
    },
    load
  );

  const enriched = useMemo(() => {
    return customers
      .map((c) => {
        const userOrders = orders.filter((o) => o.userId === c.id);
        const totalSpent = userOrders
          .filter((o) => o.status !== "cancelled" && o.status !== "returned")
          .reduce((sum, o) => sum + Number(o.amount || 0), 0);
        return {
          ...c,
          orderCount: userOrders.length,
          totalSpent,
        };
      })
      .filter((c) => {
        const q = search.toLowerCase().trim();
        return (
          !q ||
          c.name?.toLowerCase().includes(q) ||
          c.email?.toLowerCase().includes(q)
        );
      });
  }, [customers, orders, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C8B394] pb-4">
        <div>
          <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#896447]">
            Patron Registry
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#211A15] mt-1">
            Registered <span className="italic text-[#694630]">Patrons</span>
          </h1>
        </div>

        <div className="flex items-center gap-2 bg-[#F5F0E5] border border-[#896447] px-3 py-2 w-full sm:w-64">
          <Search className="w-4 h-4 text-[#896447] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patron name or email..."
            className="bg-transparent text-xs outline-none w-full"
          />
        </div>
      </div>

      {/* Mobile Patron Cards */}
      <div className="md:hidden space-y-3">
        {enriched.length === 0 ? (
          <div className="bg-[#F5F0E5] border border-[#C8B394] p-8 text-center text-xs text-[#694630]">
            <Users className="w-6 h-6 mx-auto mb-2 text-[#AD8A50]" />
            No registered patrons found yet.
          </div>
        ) : (
          enriched.map((c) => (
            <div
              key={c.id}
              className="bg-[#F5F0E5] border border-[#C8B394] p-4 text-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#211A15] truncate">
                    {c.name}
                  </p>
                  <p className="text-[#4A2E22] break-all">{c.email}</p>
                </div>
                <span className="font-semibold text-[#38251B] tabular-nums shrink-0">
                  {currency}
                  {c.totalSpent.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#E9DDC7] text-[11px] text-[#694630]">
                <span>{c.orderCount} order(s)</span>
                <span>
                  Joined {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "—"}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-[#F5F0E5] border border-[#C8B394] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#E9DDC7] border-b border-[#C8B394] font-crest uppercase tracking-[0.14em] text-[#4A2E22]">
            <tr>
              <th className="py-3.5 px-4">Patron</th>
              <th className="py-3.5 px-4">Email</th>
              <th className="py-3.5 px-4">Orders</th>
              <th className="py-3.5 px-4">Lifetime Offering</th>
              <th className="py-3.5 px-4">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9DDC7]">
            {enriched.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[#694630]">
                  <Users className="w-6 h-6 mx-auto mb-2 text-[#AD8A50]" />
                  No registered patrons found yet.
                </td>
              </tr>
            ) : (
              enriched.map((c) => (
                <tr key={c.id} className="hover:bg-[#E9DDC7]/35">
                  <td className="py-3.5 px-4 font-semibold text-[#211A15]">
                    {c.name}
                  </td>
                  <td className="py-3.5 px-4 text-[#4A2E22]">{c.email}</td>
                  <td className="py-3.5 px-4 tabular-nums">{c.orderCount}</td>
                  <td className="py-3.5 px-4 font-semibold text-[#38251B] tabular-nums">
                    {currency}
                    {c.totalSpent.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-[#694630]">
                    {c.createdAt
                      ? new Date(c.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Customers;
