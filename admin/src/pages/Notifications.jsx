import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  Bell,
  ShoppingBag,
  RotateCcw,
  XCircle,
  Check,
  CheckCheck,
  Trash2,
  ArrowRight,
  Mail,
} from "lucide-react";
import { backendUrl } from "../App";
import { useLiveSync } from "../hooks/useLiveSync";

const Notifications = ({ token }) => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${backendUrl}/api/store/notifications`, {
        headers: { token },
      });
      if (res.data.success) {
        setNotifications(res.data.notifications || []);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useLiveSync(
    {
      notifications_changed: fetchNotifications,
      orders_changed: fetchNotifications,
    },
    fetchNotifications
  );

  const markRead = async (payload) => {
    try {
      const res = await axios.post(
        `${backendUrl}/api/store/notifications/read`,
        payload,
        { headers: { token } }
      );
      if (res.data.success) {
        setNotifications(res.data.notifications || []);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteNotif = async (payload) => {
    try {
      const res = await axios.post(
        `${backendUrl}/api/store/notifications/delete`,
        payload,
        { headers: { token } }
      );
      if (res.data.success) {
        setNotifications(res.data.notifications || []);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === "UNREAD") return !n.read;
      if (filter === "NEW_ORDER") return n.type === "new_order";
      if (filter === "RETURN") return n.type === "return_requested";
      if (filter === "CANCELLED") return n.type === "order_cancelled";
      return true;
    });
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getIcon = (type) => {
    if (type === "return_requested")
      return { Icon: RotateCcw, bg: "bg-[#8B6220]", label: "Return Request" };
    if (type === "order_cancelled")
      return { Icon: XCircle, bg: "bg-[#7A2E26]", label: "Order Cancelled" };
    if (type === "contact_message")
      return { Icon: Mail, bg: "bg-[#4A2E22]", label: "Customer Message" };
    return { Icon: ShoppingBag, bg: "bg-[#38251B]", label: "New Order" };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C8B394] pb-4">
        <div>
          <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#896447]">
            Live Alerts
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#211A15] mt-1">
            Order & Return{" "}
            <span className="italic text-[#694630]">Notifications</span>
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => markRead({ all: true })}
              className="inline-flex items-center gap-1.5 btn-wooden wood-grain-walnut px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5 text-[#AD8A50]" />
              <span>Mark All Read ({unreadCount})</span>
            </button>
          )}
          {notifications.some((n) => n.read) && (
            <button
              type="button"
              onClick={() => deleteNotif({ clearRead: true })}
              className="inline-flex items-center gap-1.5 btn-parchment px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-[#7A2E26]" />
              <span>Clear Read</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "ALL", label: `All (${notifications.length})` },
          { id: "UNREAD", label: `Unread (${unreadCount})` },
          { id: "NEW_ORDER", label: "New Orders" },
          { id: "RETURN", label: "Return Requests" },
          { id: "CANCELLED", label: "Cancellations" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 text-xs font-crest tracking-[0.14em] uppercase border cursor-pointer transition-colors ${
              filter === tab.id
                ? "bg-[#38251B] text-[#F5F0E5] border-[#AD8A50]"
                : "bg-[#E9DDC7] text-[#38251B] border-[#C8B394] hover:border-[#694630]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {loading ? (
          <div className="border border-[#C8B394] bg-[#E9DDC7] p-10 text-center text-sm text-[#694630]">
            Loading notifications...
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-[#C8B394] bg-[#E9DDC7] carved-frame p-12 text-center">
            <Bell className="w-8 h-8 text-[#AD8A50] mx-auto mb-2.5" />
            <p className="font-editorial text-2xl text-[#211A15]">
              No Notifications Here
            </p>
            <p className="text-xs text-[#694630] mt-1">
              New customer orders and return requests appear here automatically
              in real time.
            </p>
          </div>
        ) : (
          filtered.map((n) => {
            const { Icon, bg, label } = getIcon(n.type);
            return (
              <div
                key={n.id}
                className={`border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  n.read
                    ? "bg-[#F5F0E5] border-[#C8B394]"
                    : "bg-[#E9DDC7] border-2 border-[#AD8A50]"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-10 h-10 ${bg} border border-[#AD8A50] flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-4 h-4 text-[#F5F0E5]" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-crest text-[10px] tracking-[0.18em] uppercase text-[#896447]">
                        {label}
                      </span>
                      {!n.read && (
                        <span className="px-2 py-0.5 bg-[#38251B] text-[#AD8A50] text-[9px] font-crest uppercase tracking-[0.16em]">
                          New
                        </span>
                      )}
                      <span className="text-[11px] text-[#896447]">
                        • {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="font-editorial text-xl text-[#211A15] mt-0.5">
                      {n.title}
                    </p>
                    <p className="text-xs sm:text-sm text-[#4A2E22] mt-1">
                      {n.message}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {n.type === "contact_message" && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (!n.read) await markRead({ id: n.id });
                        navigate("/messages");
                      }}
                      className="btn-wooden wood-grain-walnut px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>View Message</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#AD8A50]" />
                    </button>
                  )}

                  {n.orderId && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (!n.read) await markRead({ id: n.id });
                        navigate("/orders");
                      }}
                      className="btn-wooden wood-grain-walnut px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>View Order</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#AD8A50]" />
                    </button>
                  )}

                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => markRead({ id: n.id })}
                      aria-label="Mark as read"
                      className="btn-parchment px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Read</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteNotif({ id: n.id })}
                    aria-label="Delete notification"
                    className="p-2 border border-[#C8B394] bg-[#F5F0E5] text-[#7A2E26] hover:border-[#7A2E26] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Notifications;
