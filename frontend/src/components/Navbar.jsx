import React, { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Search,
  User,
  ShoppingBag,
  Heart,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { shopContext } from "../context/ShopContext";
import { DivineCrest } from "./ui/DivineCrest";

const Navbar = () => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const {
    setShowSearch,
    getCartCount,
    token,
    wishlist,
    siteSettings,
    logoutUser,
    userProfile,
  } = useContext(shopContext);

  const navLinks = [
    { label: "Home", to: "/" },
    { label: "Shop", to: "/collection" },
    { label: "About Us", to: "/about" },
    { label: "FAQ", to: "/faq" },
    { label: "Contact", to: "/contact" },
  ];

  const cartCount = getCartCount();
  const wishlistCount = Array.isArray(wishlist) ? wishlist.length : 0;

  return (
    <header className="sticky top-0 z-40 bg-[#F5F0E5] text-[#211A15] border-b border-[#896447]">
      {/* Royal Walnut Announcement Strip */}
      <div className="wood-grain-walnut text-[#E9DDC7] border-b border-[#AD8A50]/60 px-3 sm:px-4 py-1.5 text-center">
        <p className="font-crest text-[8.5px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.22em] uppercase leading-snug">
          {siteSettings?.announcementText ||
            "Free protective packaging on all spiritual idols, lamps & wooden decor"}
        </p>
      </div>

      {/* Main Old-Money Ivory & Walnut Navigation Bar */}
      <div className="bg-[#F5F0E5]">
        <div className="max-w-[1380px] mx-auto px-3 sm:px-8 lg:px-12 h-[72px] sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden p-1.5 sm:p-2 -ml-1 text-[#38251B] hover:text-[#AD8A50] transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Brand Crest & Wordmark */}
          <Link to="/" className="flex items-center gap-2 sm:gap-3 group min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 wood-grain-walnut border border-[#AD8A50] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-[1.03]">
              <DivineCrest className="w-5 h-5 sm:w-6 sm:h-6" color="#AD8A50" />
            </div>
            <div className="flex flex-col leading-none min-w-0">
              <span className="font-crest text-sm sm:text-xl tracking-[0.14em] sm:tracking-[0.22em] text-[#211A15] font-semibold uppercase truncate">
                DivineKarts
              </span>
              <span className="hidden sm:block text-[9px] font-sans-ui tracking-[0.22em] uppercase text-[#896447] mt-1">
                Handcrafted Spiritual Decor
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-9">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-1.5 font-sans-ui text-xs tracking-[0.22em] uppercase font-medium transition-colors ${
                    isActive
                      ? "text-[#38251B] font-semibold"
                      : "text-[#694630] hover:text-[#211A15]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    <span
                      className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#AD8A50] transition-transform duration-300 origin-left ${
                        isActive ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Utility Icons + Signature Carved Rope-Bound Cart Plaque */}
          <div className="h-full flex items-center gap-1 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowSearch(true);
                navigate("/collection");
              }}
              aria-label="Search collection"
              className="p-1.5 sm:p-2 text-[#38251B] hover:text-[#AD8A50] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.6]" />
            </button>

            <Link
              to="/wishlist"
              aria-label="Saved Wishlist"
              className="relative p-1.5 sm:p-2 text-[#38251B] hover:text-[#AD8A50] transition-colors hidden sm:inline-flex"
            >
              <Heart className="w-[18px] h-[18px] stroke-[1.6]" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 bg-[#38251B] text-[#E9DDC7] text-[9px] font-bold flex items-center justify-center border border-[#AD8A50]">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Account Menu */}
            <div
              className="relative"
              onMouseEnter={() => token && setAccountOpen(true)}
              onMouseLeave={() => setAccountOpen(false)}
            >
              <button
                type="button"
                onClick={() => {
                  if (!token) {
                    navigate("/login");
                  } else {
                    setAccountOpen((prev) => !prev);
                  }
                }}
                aria-label="Patron Account"
                className="p-1.5 sm:p-2 text-[#38251B] hover:text-[#AD8A50] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <User className="w-[18px] h-[18px] stroke-[1.6]" />
                {token && (
                  <span className="hidden xl:inline text-[11px] font-medium tracking-[0.12em] uppercase text-[#694630] max-w-[90px] truncate">
                    {userProfile?.name?.split(" ")[0] || "Patron"}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {token && accountOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 top-full pt-2 w-52 z-50"
                  >
                    <div className="bg-[#F5F0E5] border-2 border-[#694630] shadow-[0_10px_22px_rgba(33,26,21,0.18)] py-2">
                      <div className="px-4 py-2 border-b border-[#C8B394]">
                        <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#896447]">
                          My Account
                        </p>
                        <p className="text-xs font-semibold text-[#211A15] truncate mt-0.5">
                          {userProfile?.name || "Customer"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          navigate("/profile");
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs tracking-[0.12em] uppercase text-[#38251B] hover:bg-[#E9DDC7] transition-colors cursor-pointer"
                      >
                        My Profile & Addresses
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          navigate("/orders");
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs tracking-[0.12em] uppercase text-[#38251B] hover:bg-[#E9DDC7] transition-colors cursor-pointer"
                      >
                        My Orders
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          navigate("/wishlist");
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs tracking-[0.12em] uppercase text-[#38251B] hover:bg-[#E9DDC7] transition-colors cursor-pointer"
                      >
                        Wishlist ({wishlistCount})
                      </button>
                      <div className="border-t border-[#C8B394] mt-1 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAccountOpen(false);
                            logoutUser();
                            navigate("/login");
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs tracking-[0.12em] uppercase text-[#7A2E26] hover:bg-[#E9DDC7] transition-colors cursor-pointer font-semibold"
                        >
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Unique Carved Wooden Rope-Bound Cart Plaque Hanging Flush from Top Edge */}
            <motion.div
              whileHover={{ rotate: [0, -1.2, 1.2, 0] }}
              whileTap={{ y: 1 }}
              transition={{ duration: 0.45 }}
              className="relative self-stretch flex items-start ml-1.5 sm:ml-2 pt-[20px] sm:pt-[24px] origin-top"
            >
              {/* Twin Long Braided Ropes Anchored Flush to Top Edge (y = 0) */}
              <svg
                viewBox="0 0 120 28"
                preserveAspectRatio="none"
                className="pointer-events-none absolute top-0 left-0 w-full h-[22px] sm:h-[28px] z-20"
                aria-hidden="true"
              >
                {/* Left long braided rope from y=0 straight into eyelet */}
                <path d="M25 0 V24" stroke="#694630" strokeWidth="4.2" />
                <path d="M25 0 V24" stroke="#896447" strokeWidth="2.8" />
                <path
                  d="M23.2 3 L26.8 6 M23.2 8 L26.8 11 M23.2 13 L26.8 16 M23.2 18 L26.8 21"
                  stroke="#C8B394"
                  strokeWidth="1"
                />
                {/* Left knot seated at top of eyelet */}
                <rect x="20.5" y="20" width="9" height="5" rx="2" fill="#896447" stroke="#211A15" strokeWidth="0.9" />
                <path d="M21.5 22 L28.5 23.5" stroke="#C8B394" strokeWidth="0.8" />

                {/* Right long braided rope from y=0 straight into eyelet */}
                <path d="M95 0 V24" stroke="#694630" strokeWidth="4.2" />
                <path d="M95 0 V24" stroke="#896447" strokeWidth="2.8" />
                <path
                  d="M93.2 3 L96.8 6 M93.2 8 L96.8 11 M93.2 13 L96.8 16 M93.2 18 L96.8 21"
                  stroke="#C8B394"
                  strokeWidth="1"
                />
                {/* Right knot seated at top of eyelet */}
                <rect x="90.5" y="20" width="9" height="5" rx="2" fill="#896447" stroke="#211A15" strokeWidth="0.9" />
                <path d="M91.5 22 L98.5 23.5" stroke="#C8B394" strokeWidth="0.8" />
              </svg>

              <Link
                to="/cart"
                aria-label="Sanctuary Cart"
                className="group relative inline-flex items-center gap-1.5 sm:gap-2 dk-plaque-wood text-[#E9DDC7] border-2 border-[#694630] hover:border-[#AD8A50] rounded-[6px] pl-3 pr-3.5 py-1.5 sm:pl-5 sm:pr-5 sm:py-2 shadow-[inset_0_1px_0_rgba(200,179,148,0.28),inset_0_-3px_0_rgba(16,11,8,0.85),0_4px_10px_rgba(33,26,21,0.28)] transition-colors"
              >
                {/* Twisted rope perimeter */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-[3px] rounded-[7px] border-2 border-dashed border-[#896447]/90"
                />

                {/* Left Forged Iron Carabiner Clasp */}
                <svg
                  viewBox="0 0 22 38"
                  className="pointer-events-none absolute -left-2.5 top-1 w-4 h-7 z-20 drop-shadow-[0_2px_2px_rgba(16,11,8,0.5)]"
                  aria-hidden="true"
                >
                  <rect
                    x="4"
                    y="4"
                    width="12"
                    height="28"
                    rx="6"
                    fill="none"
                    stroke="#2D2825"
                    strokeWidth="3.8"
                  />
                  <rect
                    x="4"
                    y="4"
                    width="12"
                    height="28"
                    rx="6"
                    fill="none"
                    stroke="#69625C"
                    strokeWidth="1.2"
                  />
                  <rect x="2" y="13" width="4" height="8" rx="1" fill="#3C3632" />
                </svg>

                {/* Crisp Brass Eyelets with Dark Bore Holes Aligned Under Ropes */}
                <svg
                  viewBox="0 0 14 14"
                  className="pointer-events-none absolute top-0.5 left-[18%] -translate-x-1/2 w-3 h-3 z-10"
                  aria-hidden="true"
                >
                  <circle cx="7" cy="7" r="5.5" fill="#AD8A50" stroke="#211A15" strokeWidth="1" />
                  <circle cx="7" cy="7" r="2.4" fill="#18110C" />
                </svg>
                <svg
                  viewBox="0 0 14 14"
                  className="pointer-events-none absolute top-0.5 right-[18%] translate-x-1/2 w-3 h-3 z-10"
                  aria-hidden="true"
                >
                  <circle cx="7" cy="7" r="5.5" fill="#AD8A50" stroke="#211A15" strokeWidth="1" />
                  <circle cx="7" cy="7" r="2.4" fill="#18110C" />
                </svg>

                {/* Right-edge rope lacing */}
                <svg
                  viewBox="0 0 16 28"
                  className="pointer-events-none absolute -right-1.5 top-1/2 -translate-y-1/2 w-3.5 h-6 z-10"
                  aria-hidden="true"
                >
                  <circle cx="6" cy="6" r="2.5" fill="#AD8A50" stroke="#211A15" strokeWidth="0.8" />
                  <circle cx="6" cy="22" r="2.5" fill="#AD8A50" stroke="#211A15" strokeWidth="0.8" />
                  <path d="M6 6 L14 4 M6 6 L14 9" stroke="#896447" strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M6 22 L14 19 M6 22 L14 25" stroke="#896447" strokeWidth="1.8" strokeLinecap="round" />
                </svg>

                <ShoppingBag className="w-3.5 h-3.5 text-[#AD8A50] relative z-10 ml-1" />
                <span className="font-editorial text-sm sm:text-base font-semibold tracking-[0.04em] hidden sm:inline relative z-10">
                  Cart
                </span>
                <span className="relative z-10 min-w-[20px] h-[20px] px-1 bg-[#E9DDC7] text-[#211A15] border border-[#AD8A50] text-[10px] font-bold flex items-center justify-center tabular-nums rounded-[2px]">
                  {cartCount}
                </span>
                <span
                  aria-hidden="true"
                  className="text-xs text-[#C8B394] relative z-10 hidden sm:inline group-hover:translate-x-0.5 transition-transform"
                >
                  &rsaquo;
                </span>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#211A15]/70 z-50"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 left-0 bottom-0 w-[84%] max-w-xs wood-grain-walnut text-[#F5F0E5] border-r border-[#AD8A50] z-50 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between px-6 py-5 border-b border-[#694630]">
                  <div className="flex items-center gap-2.5">
                    <DivineCrest className="w-6 h-6" color="#AD8A50" />
                    <span className="font-crest text-base tracking-[0.2em] uppercase">
                      DivineKarts
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-1.5 text-[#C8B394] hover:text-[#F5F0E5] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="py-4 flex flex-col">
                  {navLinks.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-6 py-3.5 text-xs tracking-[0.22em] uppercase border-b border-[#4A2E22] ${
                          isActive
                            ? "bg-[#4A2E22] text-[#AD8A50] font-semibold"
                            : "text-[#E9DDC7]"
                        }`
                      }
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="w-4 h-4 text-[#AD8A50]" />
                    </NavLink>
                  ))}

                  <NavLink
                    to="/wishlist"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between px-6 py-3.5 text-xs tracking-[0.22em] uppercase border-b border-[#4A2E22] text-[#E9DDC7]"
                  >
                    <span>Wishlist ({wishlistCount})</span>
                    <ChevronRight className="w-4 h-4 text-[#AD8A50]" />
                  </NavLink>

                  <NavLink
                    to={token ? "/orders" : "/login"}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between px-6 py-3.5 text-xs tracking-[0.22em] uppercase border-b border-[#4A2E22] text-[#E9DDC7]"
                  >
                    <span>{token ? "My Orders" : "Sign In / Register"}</span>
                    <ChevronRight className="w-4 h-4 text-[#AD8A50]" />
                  </NavLink>
                </div>
              </div>

              <div className="p-6 border-t border-[#694630] text-[11px] text-[#C8B394]">
                <p className="font-crest uppercase tracking-[0.2em] text-[#AD8A50]">
                  Roorkee Workshop
                </p>
                <p className="mt-1.5 leading-relaxed">
                  Where Divinity Meets Timeless Craftsmanship.
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
