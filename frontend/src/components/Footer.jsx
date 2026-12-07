import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { shopContext } from "../context/ShopContext";
import { DivineCrest } from "./ui/DivineCrest";

const Footer = () => {
  const { siteSettings } = useContext(shopContext);

  return (
    <footer className="wood-grain-walnut text-[#E9DDC7] border-t-2 border-[#AD8A50]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#694630]">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#211A15] border border-[#AD8A50] flex items-center justify-center">
                <DivineCrest className="w-6 h-6" color="#AD8A50" />
              </div>
              <div>
                <p className="font-crest text-xl tracking-[0.2em] uppercase text-[#F5F0E5]">
                  DivineKarts
                </p>
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#AD8A50]">
                  Where Divinity Meets Timeless Craftsmanship
                </p>
              </div>
            </div>
            <p className="text-sm text-[#C8B394] leading-relaxed max-w-md mt-4">
              Handcrafted wooden altar frames, pure brass temple lamps, and
              sacred decor made by master Indian artisans for peaceful homes.
            </p>
          </div>

          {/* Collections */}
          <div className="md:col-span-2">
            <p className="font-crest text-xs tracking-[0.22em] uppercase text-[#AD8A50] mb-4">
              Collections
            </p>
            <ul className="flex flex-col gap-2.5 text-sm text-[#E9DDC7]">
              <li>
                <Link
                  to="/collection"
                  className="hover:text-[#AD8A50] transition-colors"
                >
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  to="/collection?category=Wooden%20Heritage"
                  className="hover:text-[#AD8A50] transition-colors"
                >
                  Wooden Decor
                </Link>
              </li>
              <li>
                <Link
                  to="/collection?category=Sacred%20Lamps"
                  className="hover:text-[#AD8A50] transition-colors"
                >
                  Sacred Lamps
                </Link>
              </li>
              <li>
                <Link
                  to="/collection?category=Incense%20%26%20Rituals"
                  className="hover:text-[#AD8A50] transition-colors"
                >
                  Incense & Pooja
                </Link>
              </li>
              <li>
                <Link
                  to="/collection?category=Sacred%20Sculptures"
                  className="hover:text-[#AD8A50] transition-colors"
                >
                  Idols & Sculptures
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="md:col-span-2">
            <p className="font-crest text-xs tracking-[0.22em] uppercase text-[#AD8A50] mb-4">
              Customer Care
            </p>
            <ul className="flex flex-col gap-2.5 text-sm text-[#E9DDC7]">
              <li>
                <Link
                  to="/about"
                  className="hover:text-[#AD8A50] transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/orders"
                  className="hover:text-[#AD8A50] transition-colors"
                >
                  Track Orders
                </Link>
              </li>
              <li>
                <Link
                  to="/shipping-returns"
                  className="hover:text-[#AD8A50] transition-colors"
                >
                  Shipping & Returns
                </Link>
              </li>
              <li>
                <Link
                  to="/faq"
                  className="hover:text-[#AD8A50] transition-colors"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-[#AD8A50] transition-colors"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Store Contact */}
          <div className="md:col-span-3">
            <p className="font-crest text-xs tracking-[0.22em] uppercase text-[#AD8A50] mb-4">
              Contact Info
            </p>
            <ul className="flex flex-col gap-2.5 text-sm text-[#C8B394] leading-relaxed">
              <li>
                {siteSettings?.atelierAddress ||
                  "Haveli No. 14, Johari Bazaar Heritage Lane, Jaipur 302003, India"}
              </li>
              <li className="text-[#F5F0E5]">
                {siteSettings?.supportPhone || "+91 141 402 8890"}
              </li>
              <li className="text-[#AD8A50]">
                {siteSettings?.supportEmail || "concierge@divinekarts.com"}
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#C8B394]">
          <p>
            © {new Date().getFullYear()} DivineKarts. All rights reserved.
          </p>
          <p className="font-crest tracking-[0.18em] uppercase text-[10px] text-[#AD8A50]">
            Handcrafted in India • Delivered Worldwide
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
