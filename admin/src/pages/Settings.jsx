import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { ShieldCheck, Truck } from "lucide-react";
import { backendUrl, currency } from "../App";

const Settings = ({ token }) => {
  const [settings, setSettings] = useState({
    shippingFee: 10,
    freeShippingThreshold: 250,
    supportEmail: "concierge@divinekarts.com",
    supportPhone: "+91 141 402 8890",
    atelierAddress:
      "Haveli No. 14, Johari Bazaar Heritage Lane, Jaipur 302003, India",
  });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${backendUrl}/api/store/settings`);
        if (res.data.success && res.data.settings) {
          setSettings((p) => ({ ...p, ...res.data.settings }));
        }
      } catch {
        // ignore
      }
    };
    load();
  }, []);

  const saveHandler = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        `${backendUrl}/api/store/settings`,
        { settings },
        { headers: { token } }
      );
      if (res.data.success) toast.success(res.data.message);
      else toast.error(res.data.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="border-b border-[#C8B394] pb-4">
        <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#896447]">
          Configuration & Delivery Rules
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#211A15] mt-1">
          Store <span className="italic text-[#694630]">Settings</span>
        </h1>
      </div>

      <div className="bg-[#38251B] text-[#F5F0E5] border border-[#AD8A50] p-6 flex items-center gap-4">
        <div className="w-12 h-12 bg-[#4A2E22] border border-[#AD8A50] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-6 h-6 text-[#AD8A50]" />
        </div>
        <div>
          <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#AD8A50]">
            Active Admin Session
          </p>
          <p className="font-editorial text-2xl">DivineKarts Administrator</p>
          <p className="text-xs text-[#C8B394]">
            Authenticated via JWT Admin Seal • Supabase PostgreSQL Connected
          </p>
        </div>
      </div>

      <form
        onSubmit={saveHandler}
        className="bg-[#E9DDC7]/60 border border-[#896447] carved-frame p-6 sm:p-8 space-y-5"
      >
        <div className="border border-[#C8B394] bg-[#F5F0E5] p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E9DDC7] pb-2.5">
            <Truck className="w-4 h-4 text-[#AD8A50]" />
            <h2 className="font-editorial text-2xl text-[#211A15]">
              Delivery Fee & Minimum Order Rule
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-crest uppercase tracking-[0.14em] text-[#4A2E22] mb-1">
                Minimum Order for Free Delivery ({currency})
              </label>
              <input
                type="number"
                min="0"
                value={settings.freeShippingThreshold}
                onChange={(e) =>
                  setSettings((p) => ({
                    ...p,
                    freeShippingThreshold: Number(e.target.value),
                  }))
                }
                className="w-full bg-[#E9DDC7]/50 border border-[#896447] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[10px] font-crest uppercase tracking-[0.14em] text-[#4A2E22] mb-1">
                Delivery Fee Below Minimum Order ({currency})
              </label>
              <input
                type="number"
                min="0"
                value={settings.shippingFee}
                onChange={(e) =>
                  setSettings((p) => ({
                    ...p,
                    shippingFee: Number(e.target.value),
                  }))
                }
                className="w-full bg-[#E9DDC7]/50 border border-[#896447] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <p className="text-xs text-[#694630] bg-[#E9DDC7]/60 px-3 py-2 border border-[#C8B394]">
            Active rule: Orders under{" "}
            <strong>
              {currency}
              {Number(settings.freeShippingThreshold || 0).toLocaleString()}
            </strong>{" "}
            will be charged{" "}
            <strong>
              {currency}
              {Number(settings.shippingFee || 0).toLocaleString()}
            </strong>{" "}
            delivery fee; orders{" "}
            <strong>
              {currency}
              {Number(settings.freeShippingThreshold || 0).toLocaleString()}+
            </strong>{" "}
            receive free delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-crest uppercase tracking-[0.16em] text-[#4A2E22] mb-1">
              Support Email
            </label>
            <input
              type="email"
              value={settings.supportEmail}
              onChange={(e) =>
                setSettings((p) => ({ ...p, supportEmail: e.target.value }))
              }
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-[10px] font-crest uppercase tracking-[0.16em] text-[#4A2E22] mb-1">
              Support Phone
            </label>
            <input
              type="text"
              value={settings.supportPhone}
              onChange={(e) =>
                setSettings((p) => ({ ...p, supportPhone: e.target.value }))
              }
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-crest uppercase tracking-[0.16em] text-[#4A2E22] mb-1">
            Store Address
          </label>
          <input
            type="text"
            value={settings.atelierAddress}
            onChange={(e) =>
              setSettings((p) => ({ ...p, atelierAddress: e.target.value }))
            }
            className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="btn-wooden wood-grain-walnut px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
        >
          Save Store Settings
        </button>
      </form>
    </div>
  );
};

export default Settings;
