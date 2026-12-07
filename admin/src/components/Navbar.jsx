import React from "react";
import { Link } from "react-router-dom";
import { Menu, LogOut, ExternalLink, Bell } from "lucide-react";

const Navbar = ({ setToken, onToggleMobile, unreadCount = 0 }) => {
  const storefrontUrl =
    import.meta.env.VITE_FRONTEND_URL || "http://localhost:5173";

  return (
    <header className="sticky top-0 z-30 bg-[#F5F0E5] border-b border-[#C8B394] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMobile}
          aria-label="Toggle navigation"
          className="lg:hidden p-2 -ml-2 text-[#38251B] hover:text-[#AD8A50] cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#896447]">
            DivineKarts Management
          </p>
          <p className="font-editorial text-xl font-medium text-[#211A15] leading-none mt-0.5">
            Admin Panel
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/notifications"
          aria-label="Notifications"
          className="relative p-2 bg-[#E9DDC7] border border-[#896447] text-[#38251B] hover:border-[#38251B] transition-colors"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-[#38251B] text-[#AD8A50] border border-[#AD8A50] text-[10px] font-bold flex items-center justify-center tabular-nums">
              {unreadCount}
            </span>
          )}
        </Link>

        <a
          href={storefrontUrl}
          target="_blank"
          rel="noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 btn-parchment px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em]"
        >
          <span>View Storefront</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#694630]" />
        </a>

        <button
          type="button"
          onClick={() => setToken("")}
          className="inline-flex items-center gap-2 btn-wooden wood-grain-walnut px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 text-[#AD8A50]" />
          <span>Sign Out</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
