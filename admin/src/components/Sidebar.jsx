import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  PlusSquare,
  Package,
  Layers,
  ShoppingCart,
  Users,
  CreditCard,
  FileText,
  Settings,
  Bell,
  Mail,
  X,
} from "lucide-react";

const NAV_GROUPS = [
  {
    label: "Command",
    items: [
      { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
      { to: "/orders", label: "Orders & Returns", icon: ShoppingCart },
      {
        to: "/notifications",
        label: "Notifications",
        icon: Bell,
        badgeKey: "unread",
      },
      {
        to: "/messages",
        label: "Messages",
        icon: Mail,
        badgeKey: "messages",
      },
    ],
  },
  {
    label: "Catalogue",
    items: [
      { to: "/add", label: "Add Artifact", icon: PlusSquare },
      { to: "/list", label: "Products & Stock", icon: Package },
      { to: "/categories", label: "Categories", icon: Layers },
    ],
  },
  {
    label: "Patronage",
    items: [
      { to: "/customers", label: "Customers", icon: Users },
      { to: "/payments", label: "Payments & Coupons", icon: CreditCard },
      { to: "/content", label: "Content & Reviews", icon: FileText },
      { to: "/settings", label: "Store Settings", icon: Settings },
    ],
  },
];

const SidebarContent = ({
  onClose,
  unreadCount = 0,
  unreadMessagesCount = 0,
}) => (
  <div className="flex flex-col h-full justify-between">
    <div>
      <div className="px-6 py-5 border-b border-[#694630] flex items-center justify-between">
        <div>
          <p className="font-crest text-base tracking-[0.22em] uppercase text-[#F5F0E5]">
            DivineKarts
          </p>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#AD8A50] mt-0.5">
            Admin Panel
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1 text-[#C8B394] hover:text-[#F5F0E5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="py-5 px-3 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 font-crest text-[10px] tracking-[0.22em] uppercase text-[#AD8A50]">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-2 px-3 py-2.5 text-xs tracking-[0.12em] uppercase border transition-colors ${
                        isActive
                          ? "bg-[#4A2E22] text-[#F5F0E5] border-[#AD8A50] font-semibold"
                          : "border-transparent text-[#E9DDC7] hover:bg-[#4A2E22]/60 hover:text-[#F5F0E5]"
                      }`
                    }
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 text-[#AD8A50] shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badgeKey === "unread" && unreadCount > 0 && (
                      <span className="min-w-[20px] h-5 px-1.5 bg-[#AD8A50] text-[#211A15] text-[10px] font-bold flex items-center justify-center tabular-nums">
                        {unreadCount}
                      </span>
                    )}
                    {item.badgeKey === "messages" && unreadMessagesCount > 0 && (
                      <span className="min-w-[20px] h-5 px-1.5 bg-[#AD8A50] text-[#211A15] text-[10px] font-bold flex items-center justify-center tabular-nums">
                        {unreadMessagesCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>

    <div className="p-5 border-t border-[#694630] text-[11px] text-[#C8B394] space-y-3">
      {onClose && (
        <a
          href={import.meta.env.VITE_FRONTEND_URL || "http://localhost:5173"}
          target="_blank"
          rel="noreferrer"
          className="sm:hidden block text-center bg-[#4A2E22] border border-[#AD8A50] text-[#F5F0E5] px-3 py-2 text-[10px] font-crest uppercase tracking-[0.16em]"
        >
          View Storefront
        </a>
      )}
      <div>
        <p className="font-crest text-[9px] tracking-[0.2em] uppercase text-[#AD8A50]">
          Database Engine
        </p>
        <p className="mt-1">Supabase PostgreSQL</p>
      </div>
    </div>
  </div>
);

const Sidebar = ({
  mobileOpen,
  onCloseMobile,
  unreadCount = 0,
  unreadMessagesCount = 0,
}) => {
  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 wood-grain-walnut border-r border-[#AD8A50] min-h-screen">
        <SidebarContent
          unreadCount={unreadCount}
          unreadMessagesCount={unreadMessagesCount}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#211A15]/70"
          />
          <aside className="relative w-72 max-w-[85%] wood-grain-walnut border-r border-[#AD8A50] z-10 h-full overflow-y-auto">
            <SidebarContent
              onClose={onCloseMobile}
              unreadCount={unreadCount}
              unreadMessagesCount={unreadMessagesCount}
            />
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
