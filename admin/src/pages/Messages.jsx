import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import {
  Mail,
  Search,
  Check,
  CheckCheck,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { backendUrl } from "../App";
import { useLiveSync } from "../hooks/useLiveSync";

const Messages = ({ token }) => {
  const [messages, setMessages] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchMessages = useCallback(async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${backendUrl}/api/store/messages`, {
        headers: { token },
      });
      if (res.data.success) {
        setMessages(res.data.messages || []);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  useLiveSync({ messages_changed: fetchMessages }, fetchMessages);

  const markRead = async (payload) => {
    try {
      const res = await axios.post(
        `${backendUrl}/api/store/messages/read`,
        payload,
        { headers: { token } }
      );
      if (res.data.success) {
        setMessages(res.data.messages || []);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteMessages = async (payload) => {
    try {
      const res = await axios.post(
        `${backendUrl}/api/store/messages/delete`,
        payload,
        { headers: { token } }
      );
      if (res.data.success) {
        setMessages(res.data.messages || []);
        toast.success("Message removed");
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return messages.filter((m) => {
      if (filter === "UNREAD" && m.read) return false;
      if (filter === "READ" && !m.read) return false;
      if (!q) return true;
      return (
        m.name?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        m.subject?.toLowerCase().includes(q) ||
        m.message?.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, search]);

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C8B394] pb-4">
        <div>
          <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#896447]">
            Customer Inquiries
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#211A15] mt-1">
            Contact <span className="italic text-[#694630]">Messages</span>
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
          {messages.some((m) => m.read) && (
            <button
              type="button"
              onClick={() => deleteMessages({ clearRead: true })}
              className="inline-flex items-center gap-1.5 btn-parchment px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-[#7A2E26]" />
              <span>Clear Read</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "ALL", label: `All (${messages.length})` },
            { id: "UNREAD", label: `Unread (${unreadCount})` },
            { id: "READ", label: `Read (${messages.length - unreadCount})` },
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

        <div className="flex items-center gap-2 bg-[#F5F0E5] border border-[#896447] px-3 py-2 w-full sm:w-auto">
          <Search className="w-4 h-4 text-[#896447] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sender, email, subject..."
            className="bg-transparent text-xs outline-none w-full sm:w-56"
          />
        </div>
      </div>

      {/* Message Cards */}
      <div className="space-y-4">
        {loading ? (
          <div className="border border-[#C8B394] bg-[#E9DDC7] p-10 text-center text-sm text-[#694630]">
            Loading customer messages...
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-[#C8B394] bg-[#E9DDC7] carved-frame p-12 text-center">
            <Mail className="w-8 h-8 text-[#AD8A50] mx-auto mb-2.5" />
            <p className="font-editorial text-2xl text-[#211A15]">
              No Messages Found
            </p>
            <p className="text-xs text-[#694630] mt-1">
              Messages submitted from the storefront Contact Us page appear here
              automatically.
            </p>
          </div>
        ) : (
          filtered.map((m) => (
            <div
              key={m.id}
              className={`border p-5 sm:p-6 transition-colors ${
                m.read
                  ? "bg-[#F5F0E5] border-[#C8B394]"
                  : "bg-[#E9DDC7] border-2 border-[#AD8A50]"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#C8B394]/70 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!m.read && (
                      <span className="px-2 py-0.5 bg-[#38251B] text-[#AD8A50] text-[9px] font-crest uppercase tracking-[0.16em]">
                        Unread
                      </span>
                    )}
                    <h2 className="font-editorial text-2xl font-medium text-[#211A15]">
                      {m.subject}
                    </h2>
                  </div>
                  <p className="text-xs text-[#4A2E22] mt-1">
                    From: <strong>{m.name}</strong> ({m.email}) •{" "}
                    <span className="text-[#896447]">
                      {new Date(m.createdAt).toLocaleString()}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent(
                      `Re: ${m.subject}`
                    )}`}
                    onClick={() => !m.read && markRead({ id: m.id })}
                    className="btn-wooden wood-grain-walnut px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center gap-1.5"
                  >
                    <span>Reply</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#AD8A50]" />
                  </a>

                  {!m.read && (
                    <button
                      type="button"
                      onClick={() => markRead({ id: m.id })}
                      className="btn-parchment px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Mark Read</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteMessages({ id: m.id })}
                    aria-label="Delete message"
                    className="p-2 border border-[#C8B394] bg-[#F5F0E5] text-[#7A2E26] hover:border-[#7A2E26] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#211A15] whitespace-pre-line">
                {m.message}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Messages;
