import React, { useContext, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { divineAssets } from "../assets/divinekarts/assets";
import { shopContext } from "../context/ShopContext";
import WoodenButton from "../components/ui/WoodenButton";
import { RoyalPageHeader, BrassRivets } from "../components/ui/DivineCrest";

const Contact = () => {
  const { siteSettings, backend_url } = useContext(shopContext);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await axios.post(`${backend_url}/api/store/contact`, form);
      if (res.data.success) {
        toast.success(res.data.message);
        setForm({ name: "", email: "", subject: "", message: "" });
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#F5F0E5]">
      <RoyalPageHeader
        eyebrow="Get in Touch"
        title="Contact"
        highlight="Us"
        subtitle="Have questions about sizing, custom wood orders, or your delivery? We are happy to help."
      />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 relative wood-grain-walnut text-[#F5F0E5] border-2 border-[#AD8A50] p-6 sm:p-7 space-y-6">
          <BrassRivets />

          <div className="bg-[#211A15] p-2.5 border border-[#AD8A50]">
            <img
              src={divineAssets.sacredCrossLamp}
              alt="DivineKarts Store"
              className="w-full aspect-[4/3] object-cover"
            />
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3 pb-3 border-b border-[#694630]">
              <MapPin className="w-4 h-4 text-[#AD8A50] mt-1 shrink-0" />
              <div>
                <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#AD8A50]">
                  Our Store
                </p>
                <p className="mt-1 text-[#E9DDC7] leading-relaxed">
                  {siteSettings?.atelierAddress ||
                    "Haveli No. 14, Johari Bazaar Heritage Lane, Jaipur 302003, India"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 pb-3 border-b border-[#694630]">
              <Phone className="w-4 h-4 text-[#AD8A50] mt-1 shrink-0" />
              <div>
                <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#AD8A50]">
                  Phone
                </p>
                <p className="mt-1 text-[#F5F0E5]">
                  {siteSettings?.supportPhone || "+91 141 402 8890"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 pb-3 border-b border-[#694630]">
              <Mail className="w-4 h-4 text-[#AD8A50] mt-1 shrink-0" />
              <div>
                <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#AD8A50]">
                  Email
                </p>
                <p className="mt-1 text-[#E9DDC7]">
                  {siteSettings?.supportEmail || "concierge@divinekarts.com"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#AD8A50] mt-1 shrink-0" />
              <div>
                <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#AD8A50]">
                  Store Hours
                </p>
                <p className="mt-1 text-[#C8B394]">
                  Monday – Saturday, 10:00 AM – 7:30 PM IST
                </p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 relative border-2 border-[#694630] parchment-texture carved-frame p-7 sm:p-10 space-y-5"
        >
          <BrassRivets />
          <div className="border-b border-[#C8B394] pb-4">
            <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#896447]">
              Customer Support
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#211A15] mt-1">
              Send Us a Message
            </h2>
            <p className="text-sm text-[#694630] mt-1">
              Ask us about custom wood sizes, product care, or your order
              status.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-crest text-[10px] tracking-[0.16em] uppercase text-[#4A2E22] mb-1.5">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Enter your name"
                className="w-full bg-[#F5F0E5] border border-[#896447] px-3.5 py-2.5 text-sm outline-none focus:border-[#38251B]"
              />
            </div>
            <div>
              <label className="block font-crest text-[10px] tracking-[0.16em] uppercase text-[#4A2E22] mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="you@example.com"
                className="w-full bg-[#F5F0E5] border border-[#896447] px-3.5 py-2.5 text-sm outline-none focus:border-[#38251B]"
              />
            </div>
          </div>

          <div>
            <label className="block font-crest text-[10px] tracking-[0.16em] uppercase text-[#4A2E22] mb-1.5">
              Subject *
            </label>
            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) =>
                setForm((p) => ({ ...p, subject: e.target.value }))
              }
              placeholder="e.g. Custom Wooden Mandir Question"
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3.5 py-2.5 text-sm outline-none focus:border-[#38251B]"
            />
          </div>

          <div>
            <label className="block font-crest text-[10px] tracking-[0.16em] uppercase text-[#4A2E22] mb-1.5">
              Message *
            </label>
            <textarea
              required
              value={form.message}
              onChange={(e) =>
                setForm((p) => ({ ...p, message: e.target.value }))
              }
              placeholder="How can we help you?"
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3.5 py-2.5 text-sm h-36 resize-none outline-none focus:border-[#38251B]"
            />
          </div>

          <div className="pt-3">
            <WoodenButton
              type="submit"
              variant="primary"
              size="lg"
              hanging
              disabled={sending}
            >
              {sending ? "Sending..." : "Send Message"}
            </WoodenButton>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Contact;
