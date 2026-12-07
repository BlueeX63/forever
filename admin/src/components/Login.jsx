import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { ShieldCheck } from "lucide-react";
import { backendUrl } from "../App";
import sacredLampImg from "../assets/divinekarts/sacred-cross-lamp.jpg";

const Login = ({ setToken }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(backendUrl + "/api/user/admin", {
        email,
        password,
      });
      if (res.data.success) {
        setToken(res.data.token);
        toast.success("Entered DivineKarts Royal Atelier Command");
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F0E5] flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 border border-[#694630] bg-[#E9DDC7] carved-frame overflow-hidden shadow-[0_14px_34px_rgba(33,26,21,0.16)]">
        {/* Heritage Visual Panel */}
        <div className="md:col-span-5 wood-grain-walnut text-[#F5F0E5] p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#AD8A50]">
          <div>
            <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#AD8A50]">
              DivineKarts Management
            </p>
            <h2 className="font-editorial text-3xl font-medium mt-2">
              Royal Atelier Ledger
            </h2>
            <p className="text-xs text-[#C8B394] mt-2 leading-relaxed">
              Oversee curated sculptures, Sheesham wood inventory, patron
              orders, and artisan guild commissions.
            </p>
          </div>
          <div className="mt-6 border border-[#AD8A50]/60 p-1.5 bg-[#211A15]">
            <img
              src={sacredLampImg}
              alt="DivineKarts Sanctuary Lamp"
              className="w-full aspect-[4/3] object-cover"
            />
          </div>
        </div>

        {/* Form Panel */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center bg-[#F5F0E5]">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 text-[#896447] mb-2">
              <ShieldCheck className="w-4 h-4 text-[#AD8A50]" />
              <span className="font-crest text-[10px] tracking-[0.22em] uppercase">
                Curator Authentication
              </span>
            </div>
            <h1 className="font-editorial text-4xl font-medium text-[#211A15]">
              Admin Sign In
            </h1>
          </div>

          <form onSubmit={submitHandler} className="space-y-4">
            <div>
              <label className="block font-crest text-[10px] tracking-[0.18em] uppercase text-[#4A2E22] mb-1.5">
                Curator Email
              </label>
              <input
                className="w-full bg-[#E9DDC7]/60 border border-[#896447] px-3.5 py-2.5 text-sm text-[#211A15] outline-none focus:border-[#38251B]"
                type="email"
                placeholder="admin@forever.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block font-crest text-[10px] tracking-[0.18em] uppercase text-[#4A2E22] mb-1.5">
                Access Passphrase
              </label>
              <input
                className="w-full bg-[#E9DDC7]/60 border border-[#896447] px-3.5 py-2.5 text-sm text-[#211A15] outline-none focus:border-[#38251B]"
                type="password"
                placeholder="Enter administrator password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-wooden wood-grain-walnut py-3 text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer"
              >
                {loading ? "Authenticating..." : "Enter Atelier Command"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
