import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { shopContext } from "../context/ShopContext";
import { divineAssets } from "../assets/divinekarts/assets";
import WoodenButton from "../components/ui/WoodenButton";
import { DivineCrest, BrassRivets } from "../components/ui/DivineCrest";

const Login = () => {
  const { token, setToken, backend_url } = useContext(shopContext);
  const navigate = useNavigate();
  const [currentState, setCurrentState] = useState("Log in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint =
        currentState === "Log in" ? "/api/user/login" : "/api/user/register";
      const payload =
        currentState === "Log in"
          ? { email, password }
          : { name, email, password };

      const res = await axios.post(backend_url + endpoint, payload);
      if (res.data.success) {
        setToken(res.data.token);
        localStorage.setItem("token", res.data.token);
        toast.success(
          currentState === "Log in"
            ? "Welcome back to DivineKarts"
            : "Account created successfully"
        );
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      navigate("/");
    }
  }, [token, navigate]);

  return (
    <div className="bg-[#F5F0E5] min-h-[82vh] flex items-center justify-center px-4 py-14">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 border-2 border-[#694630] shadow-[0_18px_36px_rgba(33,26,21,0.18)]">
        <div className="md:col-span-5 relative wood-grain-walnut text-[#F5F0E5] p-7 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#AD8A50]">
          <BrassRivets />
          <div>
            <div className="w-11 h-11 bg-[#211A15] border border-[#AD8A50] flex items-center justify-center mb-4">
              <DivineCrest className="w-6 h-6" color="#AD8A50" />
            </div>
            <p className="font-crest text-[10px] tracking-[0.24em] uppercase text-[#AD8A50]">
              DivineKarts Account
            </p>
            <h2 className="font-editorial text-3xl font-medium mt-1.5">
              Welcome to{" "}
              <span className="italic text-[#E9DDC7]">DivineKarts</span>
            </h2>
            <p className="text-xs text-[#C8B394] mt-2 leading-relaxed">
              Save your wishlist, manage delivery addresses, and track your
              orders easily.
            </p>
          </div>

          <div className="mt-6 bg-[#211A15] border border-[#AD8A50]/70 p-2">
            <img
              src={divineAssets.walnutOmAltar}
              alt="Royal Walnut Carved Om Altar Frame"
              className="w-full aspect-[4/3] object-cover"
            />
          </div>
        </div>

        <div className="md:col-span-7 parchment-texture p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#896447]">
              {currentState === "Log in" ? "Sign In" : "Create Account"}
            </p>
            <h1 className="font-editorial text-4xl font-medium text-[#211A15] mt-1">
              {currentState === "Log in" ? "Log In" : "Register"}
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {currentState === "Sign up" && (
              <div>
                <label className="block text-[10px] font-crest uppercase tracking-[0.18em] text-[#4A2E22] mb-1.5">
                  Full Name
                </label>
                <input
                  onChange={(e) => setName(e.target.value)}
                  value={name}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#F5F0E5] border border-[#896447] text-sm text-[#211A15] outline-none focus:border-[#38251B]"
                  type="text"
                  placeholder="Enter your name"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-crest uppercase tracking-[0.18em] text-[#4A2E22] mb-1.5">
                Email Address
              </label>
              <input
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                required
                className="w-full px-3.5 py-2.5 bg-[#F5F0E5] border border-[#896447] text-sm text-[#211A15] outline-none focus:border-[#38251B]"
                type="email"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-[10px] font-crest uppercase tracking-[0.18em] text-[#4A2E22] mb-1.5">
                Password
              </label>
              <input
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                required
                className="w-full px-3.5 py-2.5 bg-[#F5F0E5] border border-[#896447] text-sm text-[#211A15] outline-none focus:border-[#38251B]"
                type="password"
                placeholder="Minimum 8 characters"
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1 text-[#694630]">
              <span>Secure login</span>
              {currentState === "Log in" ? (
                <button
                  type="button"
                  onClick={() => setCurrentState("Sign up")}
                  className="font-semibold text-[#38251B] hover:text-[#AD8A50] underline cursor-pointer"
                >
                  Create new account
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCurrentState("Log in")}
                  className="font-semibold text-[#38251B] hover:text-[#AD8A50] underline cursor-pointer"
                >
                  Already have an account? Log in
                </button>
              )}
            </div>

            <div className="pt-5">
              <WoodenButton
                type="submit"
                variant="primary"
                size="lg"
                hanging
                disabled={loading}
                className="w-full"
              >
                {loading
                  ? "Please wait..."
                  : currentState === "Log in"
                  ? "Log In"
                  : "Register"}
              </WoodenButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
