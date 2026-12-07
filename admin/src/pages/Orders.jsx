import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Package, Search } from "lucide-react";
import { backendUrl, currency } from "../App";
import RoyalSelect from "../components/RoyalSelect";
import { useLiveSync } from "../hooks/useLiveSync";

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchAllOrders = useCallback(async () => {
    try {
      if (!token) return;
      const res = await axios.post(
        backendUrl + "/api/order/list",
        {},
        { headers: { token } }
      );
      if (res.data.success) {
        setOrders(res.data.orders || []);
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }, [token]);

  const statusHandler = async (value, orderId) => {
    try {
      const res = await axios.post(
        backendUrl + "/api/order/status",
        { orderId, status: value },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success("Order status updated");
        await fetchAllOrders();
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const returnStatusHandler = async (value, orderId) => {
    try {
      const res = await axios.post(
        backendUrl + "/api/order/return-status",
        { orderId, returnStatus: value },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        await fetchAllOrders();
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, [fetchAllOrders]);

  useLiveSync(
    {
      orders_changed: fetchAllOrders,
      notifications_changed: fetchAllOrders,
    },
    fetchAllOrders
  );

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        String(o.status).toLowerCase() === statusFilter.toLowerCase();
      const q = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !q ||
        String(o._id).toLowerCase().includes(q) ||
        `${o.address?.firstName || ""} ${o.address?.lastName || ""}`
          .toLowerCase()
          .includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C8B394] pb-4">
        <div>
          <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#896447]">
            Fulfillment & Returns
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#211A15] mt-1">
            Patron <span className="italic text-[#694630]">Orders</span>
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2 bg-[#F5F0E5] border border-[#896447] px-3 py-2 w-full sm:w-auto">
            <Search className="w-4 h-4 text-[#896447] shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search order or patron..."
              className="bg-transparent text-xs outline-none w-full sm:w-48"
            />
          </div>
          <RoyalSelect
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            size="sm"
            className="w-full sm:w-auto sm:min-w-[175px]"
            options={[
              { value: "ALL", label: "All Statuses" },
              { value: "Order Placed", label: "Order Placed" },
              { value: "Packing", label: "Packing" },
              { value: "Shipped", label: "Shipped" },
              { value: "Out for delivery", label: "Out for delivery" },
              { value: "delivered", label: "Delivered" },
              { value: "cancelled", label: "Cancelled" },
              { value: "returned", label: "Returned" },
            ]}
          />
        </div>
      </div>

      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="border border-[#C8B394] bg-[#E9DDC7] p-12 text-center text-sm text-[#694630]">
            No matching patron orders found.
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div
              key={order._id}
              className="grid grid-cols-1 lg:grid-cols-[0.4fr_2.2fr_1.3fr_0.8fr_1.3fr] gap-5 items-start border border-[#896447] bg-[#F5F0E5] carved-frame p-5 text-xs"
            >
              <div className="w-11 h-11 bg-[#38251B] border border-[#AD8A50] flex items-center justify-center shrink-0">
                <Package className="w-5 h-5 text-[#AD8A50]" />
              </div>

              <div>
                <p className="font-crest text-[10px] tracking-[0.18em] uppercase text-[#896447] mb-1.5">
                  Order #{String(order._id).slice(-8).toUpperCase()}
                </p>
                <div className="space-y-1 text-[#211A15] font-medium">
                  {(order.items || []).map((item, idx) => (
                    <p key={idx}>
                      {item.name} × {item.quantity}{" "}
                      <span className="text-[#694630]">({item.size})</span>
                    </p>
                  ))}
                </div>
                <p className="mt-3 font-semibold text-[#38251B]">
                  {order.address?.firstName} {order.address?.lastName}
                </p>
                <p className="text-[#694630] mt-0.5">
                  {order.address?.street}, {order.address?.city},{" "}
                  {order.address?.state}, {order.address?.country} —{" "}
                  {order.address?.zipcode}
                </p>
                <p className="text-[#694630] mt-0.5">{order.address?.phone}</p>
              </div>

              <div className="space-y-1.5 text-[#4A2E22]">
                <p>Items: {order.items?.length || 0}</p>
                <p className="uppercase">Method: {order.paymentMethod}</p>
                <p>
                  Payment:{" "}
                  <span className="font-semibold">
                    {order.payment ? "Settled" : "Pending"}
                  </span>
                </p>
                <p>Date: {new Date(order.date).toLocaleDateString()}</p>

                {order.returnStatus && order.returnStatus !== "none" && (
                  <div className="mt-2 p-2 bg-[#E9DDC7] border border-[#AD8A50]">
                    <p className="font-semibold text-[#8B6220] uppercase">
                      Return: {order.returnStatus}
                    </p>
                    {order.returnReason && (
                      <p className="text-[11px] text-[#4A2E22] mt-0.5">
                        Reason: {order.returnReason}
                      </p>
                    )}
                  </div>
                )}

                {order.status === "cancelled" && (
                  <div className="mt-2 p-2 bg-[#E9DDC7] border border-[#7A2E26]">
                    <p className="font-semibold text-[#7A2E26] uppercase">
                      Order Cancelled
                    </p>
                    {order.cancelReason && (
                      <p className="text-[11px] text-[#4A2E22] mt-0.5">
                        Reason: {order.cancelReason}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <p className="font-editorial text-2xl font-semibold text-[#38251B] tabular-nums">
                  {currency}
                  {Number(order.amount).toLocaleString()}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <RoyalSelect
                  onChange={(val) => statusHandler(val, order._id)}
                  value={order.status}
                  variant="parchment"
                  size="sm"
                  className="w-full"
                  disabled={
                    order.status === "delivered" ||
                    order.status === "cancelled" ||
                    order.status === "returned" ||
                    order.returnStatus === "completed"
                  }
                  options={[
                    { value: "Order Placed", label: "Order Placed" },
                    { value: "Packing", label: "Packing" },
                    { value: "Shipped", label: "Shipped" },
                    { value: "Out for delivery", label: "Out for delivery" },
                    { value: "delivered", label: "Delivered" },
                    { value: "cancelled", label: "Cancelled" },
                    { value: "returned", label: "Returned" },
                  ]}
                />

                {order.returnStatus && order.returnStatus !== "none" && (
                  <RoyalSelect
                    onChange={(val) => returnStatusHandler(val, order._id)}
                    value={order.returnStatus || "none"}
                    variant="gold"
                    size="sm"
                    className="w-full"
                    disabled={order.returnStatus === "completed"}
                    options={[
                      { value: "requested", label: "Return Requested" },
                      { value: "approved", label: "Approve Return" },
                      { value: "rejected", label: "Reject Return" },
                      { value: "completed", label: "Return Completed" },
                    ]}
                  />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Orders;
