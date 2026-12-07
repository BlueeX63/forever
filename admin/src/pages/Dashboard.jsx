import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  IndianRupee,
  ShoppingBag,
  Clock,
  Users,
  AlertTriangle,
  PlusSquare,
  ArrowRight,
  Award,
  RotateCcw,
  Bell,
} from "lucide-react";
import { backendUrl, currency } from "../App";
import { useLiveSync } from "../hooks/useLiveSync";

const Dashboard = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    if (!token) return;
    try {
      const [ordersRes, productsRes, customersRes] = await Promise.allSettled([
        axios.post(`${backendUrl}/api/order/list`, {}, { headers: { token } }),
        axios.get(`${backendUrl}/api/product/list`),
        axios.post(`${backendUrl}/api/user/list`, {}, { headers: { token } }),
      ]);

      if (ordersRes.status === "fulfilled" && ordersRes.value.data.success) {
        setOrders(ordersRes.value.data.orders || []);
      }
      if (
        productsRes.status === "fulfilled" &&
        productsRes.value.data.success
      ) {
        setProducts(productsRes.value.data.products || []);
      }
      if (
        customersRes.status === "fulfilled" &&
        customersRes.value.data.success
      ) {
        setCustomers(customersRes.value.data.customers || []);
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useLiveSync(
    {
      orders_changed: loadAll,
      products_changed: loadAll,
      customers_changed: loadAll,
      notifications_changed: loadAll,
    },
    loadAll
  );

  const quickUpdateStatus = async (orderId, status) => {
    try {
      const res = await axios.post(
        `${backendUrl}/api/order/status`,
        { orderId, status },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(`Order updated to ${status}`);
        loadAll();
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const quickUpdateReturn = async (orderId, returnStatus) => {
    try {
      const res = await axios.post(
        `${backendUrl}/api/order/return-status`,
        { orderId, returnStatus },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        loadAll();
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const metrics = useMemo(() => {
    const activeOrders = orders.filter(
      (o) => o.status !== "cancelled" && o.status !== "returned"
    );
    const totalRevenue = activeOrders.reduce(
      (sum, o) => sum + Number(o.amount || 0),
      0
    );
    const pendingOrders = orders.filter(
      (o) =>
        o.status !== "delivered" &&
        o.status !== "cancelled" &&
        o.status !== "returned"
    ).length;

    const uniqueOrderUsers = new Set(orders.map((o) => o.userId)).size;
    const totalCustomers = Math.max(customers.length, uniqueOrderUsers);

    return {
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      totalCustomers,
    };
  }, [orders, customers]);

  const newOrders = useMemo(
    () =>
      orders
        .filter((o) => String(o.status).toLowerCase() === "order placed")
        .slice(0, 6),
    [orders]
  );

  const pendingReturns = useMemo(
    () =>
      orders
        .filter((o) => o.returnStatus === "requested" || o.returnStatus === "approved")
        .slice(0, 5),
    [orders]
  );

  const chartBars = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleString("en-US", { month: "short" });
      months.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label,
        revenue: 0,
        count: 0,
      });
    }

    orders.forEach((o) => {
      if (o.status === "cancelled" || o.status === "returned") return;
      const od = new Date(Number(o.date));
      const key = `${od.getFullYear()}-${od.getMonth()}`;
      const match = months.find((m) => m.key === key);
      if (match) {
        match.revenue += Number(o.amount || 0);
        match.count += 1;
      }
    });

    const maxRev = Math.max(100, ...months.map((m) => m.revenue));
    return months.map((m) => ({
      ...m,
      heightPct: Math.max(6, Math.round((m.revenue / maxRev) * 100)),
    }));
  }, [orders]);

  const lowStockItems = useMemo(
    () => products.filter((p) => (p.stock ?? 25) <= 10).slice(0, 5),
    [products]
  );

  const bestsellers = useMemo(
    () =>
      products
        .filter((p) => p.bestseller)
        .concat(products.filter((p) => !p.bestseller))
        .slice(0, 4),
    [products]
  );

  const recentOrders = orders.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C8B394] pb-5">
        <div>
          <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#896447]">
            Executive Overview
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#211A15] mt-1">
            Store <span className="italic text-[#694630]">Dashboard</span>
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/add"
            className="inline-flex items-center gap-2 btn-wooden wood-grain-walnut px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
          >
            <PlusSquare className="w-4 h-4 text-[#AD8A50]" />
            <span>Add Product</span>
          </Link>
          <Link
            to="/notifications"
            className="inline-flex items-center gap-2 btn-parchment px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
          >
            <Bell className="w-3.5 h-3.5 text-[#694630]" />
            <span>Notifications</span>
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {[
          {
            label: "Total Revenue",
            value: `${currency}${metrics.totalRevenue.toLocaleString()}`,
            sub: "Active settled & COD orders",
            icon: IndianRupee,
          },
          {
            label: "Total Orders",
            value: metrics.totalOrders,
            sub: `${newOrders.length} new awaiting packing`,
            icon: ShoppingBag,
          },
          {
            label: "Pending Dispatch",
            value: metrics.pendingOrders,
            sub: `${pendingReturns.length} return action(s)`,
            icon: Clock,
          },
          {
            label: "Customers",
            value: metrics.totalCustomers,
            sub: `${products.length} products live`,
            icon: Users,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-[#E9DDC7] border border-[#896447] carved-frame p-5 flex items-start justify-between gap-4"
            >
              <div>
                <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#694630]">
                  {kpi.label}
                </p>
                <p className="font-editorial text-3xl sm:text-4xl font-semibold text-[#211A15] mt-1.5 tabular-nums">
                  {loading ? "—" : kpi.value}
                </p>
                <p className="text-[11px] text-[#694630] mt-1">{kpi.sub}</p>
              </div>
              <div className="w-10 h-10 bg-[#38251B] border border-[#AD8A50] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-[#AD8A50]" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Live New Orders & Pending Returns Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* New Orders Queue */}
        <div className="lg:col-span-7 bg-[#F5F0E5] border-2 border-[#694630] carved-frame p-4 sm:p-6 min-w-0">
          <div className="flex items-center justify-between border-b border-[#C8B394] pb-3 mb-4">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#AD8A50]" />
              <h2 className="font-editorial text-2xl font-medium text-[#211A15]">
                New Orders ({newOrders.length})
              </h2>
            </div>
            <Link
              to="/orders"
              className="text-xs font-crest tracking-[0.14em] uppercase text-[#694630] hover:text-[#211A15] inline-flex items-center gap-1"
            >
              <span>All Orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {newOrders.length === 0 ? (
            <p className="text-sm text-[#694630] py-4">
              No brand-new orders waiting to be packed right now.
            </p>
          ) : (
            <div className="space-y-3">
              {newOrders.map((o) => (
                <div
                  key={o._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#E9DDC7]/60 border border-[#C8B394] p-3.5 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-[#38251B] text-[#AD8A50] font-crest text-[9px] uppercase tracking-[0.15em]">
                        New
                      </span>
                      <span className="font-semibold text-[#211A15]">
                        #{String(o._id).slice(-6).toUpperCase()} •{" "}
                        {o.address?.firstName} {o.address?.lastName}
                      </span>
                    </div>
                    <p className="text-[#694630] mt-1">
                      {o.items?.length || 0} item(s) •{" "}
                      <span className="font-semibold text-[#38251B]">
                        {currency}
                        {Number(o.amount).toLocaleString()}
                      </span>{" "}
                      • {String(o.paymentMethod).toUpperCase()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => quickUpdateStatus(o._id, "Packing")}
                    className="btn-wooden wood-grain-walnut px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] cursor-pointer shrink-0"
                  >
                    Mark Packing
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Return Requests Queue */}
        <div className="lg:col-span-5 bg-[#E9DDC7] border-2 border-[#896447] carved-frame p-4 sm:p-6 min-w-0">
          <div className="flex items-center justify-between border-b border-[#C8B394] pb-3 mb-4">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-[#8B6220]" />
              <h2 className="font-editorial text-2xl font-medium text-[#211A15]">
                Return Requests ({pendingReturns.length})
              </h2>
            </div>
            <Link
              to="/orders"
              className="text-xs font-crest tracking-[0.14em] uppercase text-[#694630] hover:text-[#211A15]"
            >
              Manage
            </Link>
          </div>

          {pendingReturns.length === 0 ? (
            <p className="text-sm text-[#694630] py-4">
              No active return requests right now.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingReturns.map((o) => (
                <div
                  key={o._id}
                  className="bg-[#F5F0E5] border border-[#AD8A50] p-3.5 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#211A15]">
                      #{String(o._id).slice(-6).toUpperCase()} •{" "}
                      {o.address?.firstName} {o.address?.lastName}
                    </span>
                    <span className="px-2 py-0.5 bg-[#E9DDC7] border border-[#AD8A50] text-[10px] font-crest uppercase text-[#8B6220]">
                      {o.returnStatus}
                    </span>
                  </div>
                  {o.returnReason && (
                    <p className="text-[#694630]">Reason: {o.returnReason}</p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {o.returnStatus === "requested" && (
                      <>
                        <button
                          type="button"
                          onClick={() => quickUpdateReturn(o._id, "approved")}
                          className="btn-wooden wood-grain-walnut px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => quickUpdateReturn(o._id, "rejected")}
                          className="btn-parchment px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {o.returnStatus === "approved" && (
                      <button
                        type="button"
                        onClick={() => quickUpdateReturn(o._id, "completed")}
                        className="btn-wooden wood-grain-walnut px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] cursor-pointer"
                      >
                        Complete & Restock
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Revenue Chart + Inventory Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-[#F5F0E5] border border-[#C8B394] carved-frame p-6">
          <div className="flex items-center justify-between border-b border-[#C8B394] pb-3 mb-6">
            <div>
              <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#896447]">
                6-Month Trajectory
              </p>
              <h2 className="font-editorial text-2xl font-medium text-[#211A15]">
                Revenue & Order Volume
              </h2>
            </div>
            <span className="text-xs text-[#694630]">
              Solid Walnut = Revenue
            </span>
          </div>

          <div className="h-56 flex items-end justify-between gap-3 sm:gap-6 pt-6 border-b border-[#896447]">
            {chartBars.map((bar) => (
              <div
                key={bar.key}
                className="flex-1 flex flex-col items-center justify-end h-full group"
              >
                <span className="text-[10px] font-semibold text-[#38251B] mb-1.5 tabular-nums">
                  {currency}
                  {bar.revenue.toLocaleString()}
                </span>
                <div
                  style={{ height: `${bar.heightPct}%` }}
                  className="w-full max-w-[54px] bg-[#38251B] border border-[#AD8A50] group-hover:bg-[#4A2E22] transition-colors relative"
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-[#AD8A50]" />
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between gap-3 sm:gap-6 pt-2.5">
            {chartBars.map((bar) => (
              <div key={bar.key} className="flex-1 text-center">
                <p className="font-crest text-[10px] tracking-[0.16em] uppercase text-[#4A2E22]">
                  {bar.label}
                </p>
                <p className="text-[10px] text-[#896447]">
                  {bar.count} orders
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#E9DDC7] border border-[#C8B394] carved-frame p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-[#C8B394] pb-3 mb-4">
              <AlertTriangle className="w-4 h-4 text-[#8B6220]" />
              <h2 className="font-editorial text-2xl font-medium text-[#211A15]">
                Low Stock Alerts
              </h2>
            </div>

            {lowStockItems.length === 0 ? (
              <p className="text-sm text-[#694630]">
                All products have healthy stock levels.
              </p>
            ) : (
              <div className="space-y-3">
                {lowStockItems.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between gap-3 bg-[#F5F0E5] border border-[#C8B394] p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#211A15] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#896447]">
                        {item.category}
                      </p>
                    </div>
                    <span className="px-2 py-1 bg-[#38251B] text-[#E9DDC7] border border-[#AD8A50] font-semibold shrink-0 tabular-nums">
                      {item.stock ?? 0} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/list"
            className="mt-5 text-xs font-crest tracking-[0.18em] uppercase text-[#38251B] hover:text-[#AD8A50] inline-flex items-center gap-1.5"
          >
            <span>Adjust Stock</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Recent Orders + Bestsellers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-[#F5F0E5] border border-[#C8B394] p-4 sm:p-6 min-w-0">
          <div className="flex items-center justify-between border-b border-[#C8B394] pb-3 mb-4">
            <h2 className="font-editorial text-2xl font-medium text-[#211A15]">
              Recent Orders
            </h2>
            <Link
              to="/orders"
              className="text-xs font-crest tracking-[0.16em] uppercase text-[#694630] hover:text-[#211A15]"
            >
              View All
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-sm text-[#694630] py-4">
              No orders recorded yet.
            </p>
          ) : (
            <>
              <div className="sm:hidden space-y-2.5">
                {recentOrders.map((o) => (
                  <div
                    key={o._id}
                    className="border border-[#C8B394] bg-[#E9DDC7]/40 p-3 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#211A15]">
                        {o.address?.firstName} {o.address?.lastName}
                      </span>
                      <span className="font-semibold text-[#38251B] tabular-nums">
                        {currency}
                        {Number(o.amount).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#694630]">
                        {new Date(o.date).toLocaleDateString()}
                      </span>
                      <span className="px-2 py-0.5 bg-[#E9DDC7] border border-[#C8B394] text-[10px] font-crest uppercase tracking-[0.12em]">
                        {o.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#C8B394] text-[#896447] font-crest uppercase tracking-[0.14em]">
                      <th className="py-2.5 pr-4">Customer</th>
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">Amount</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9DDC7]">
                    {recentOrders.map((o) => (
                      <tr key={o._id}>
                        <td className="py-3 pr-4 font-medium text-[#211A15]">
                          {o.address?.firstName} {o.address?.lastName}
                        </td>
                        <td className="py-3 pr-4 text-[#694630]">
                          {new Date(o.date).toLocaleDateString()}
                        </td>
                        <td className="py-3 pr-4 font-semibold text-[#38251B] tabular-nums">
                          {currency}
                          {Number(o.amount).toLocaleString()}
                        </td>
                        <td className="py-3">
                          <span className="px-2.5 py-1 bg-[#E9DDC7] border border-[#C8B394] text-[10px] font-crest uppercase tracking-[0.14em]">
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-4 bg-[#F5F0E5] border border-[#C8B394] p-4 sm:p-6 min-w-0">
          <div className="flex items-center gap-2 border-b border-[#C8B394] pb-3 mb-4">
            <Award className="w-4 h-4 text-[#AD8A50]" />
            <h2 className="font-editorial text-2xl font-medium text-[#211A15]">
              Bestsellers
            </h2>
          </div>

          <div className="space-y-3">
            {bestsellers.map((p) => (
              <div
                key={p._id}
                className="flex items-center gap-3 border border-[#E9DDC7] p-2.5 bg-[#E9DDC7]/35"
              >
                <img
                  src={p.image?.[0]}
                  alt={p.name}
                  className="w-12 h-14 object-cover border border-[#C8B394] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-editorial text-base text-[#211A15] truncate">
                    {p.name}
                  </p>
                  <p className="text-[11px] text-[#694630] tabular-nums">
                    {currency}
                    {p.price} • {p.category}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
