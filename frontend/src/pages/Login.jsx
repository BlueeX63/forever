import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { ShieldCheck, ArrowLeft, RefreshCw } from "lucide-react";
import { shopContext } from "../context/ShopContext";
import { divineAssets } from "../assets/divinekarts/assets";
import WoodenButton from "../components/ui/WoodenButton";
import { DivineCrest, BrassRivets } from "../components/ui/DivineCrest";

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();

const GoogleIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1.1-.2-1.6H12z"
    />
    <path
      fill="#34A853"
      d="M3.7 7.4l3.2 2.4C7.8 7.5 9.7 6 12 6c1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.5 12 2.5c-3.7 0-6.9 2.1-8.3 4.9z"
    />
    <path
      fill="#FBBC05"
      d="M12 21.5c2.5 0 4.6-.8 6.2-2.3l-2.9-2.4c-.8.6-1.8 1-3.3 1-3.8 0-5.1-2.5-5.4-3.8l-3.2 2.5C4.8 19.4 8.1 21.5 12 21.5z"
    />
    <path
      fill="#4285F4"
      d="M21.1 12.3c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.4-1.1 2.4-2.1 3.1l2.9 2.4c1.7-1.6 2.9-3.9 2.9-7.8z"
    />
  </svg>
);

const Login = () => {
  const { token, setToken, backend_url } = useContext(shopContext);
  const navigate = useNavigate();
  const [currentState, setCurrentState] = useState("Log in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Brevo Email OTP State (for Email Login & Sign Up)
  const [otpStep, setOtpStep] = useState(false);
  const [otpPurpose, setOtpPurpose] = useState("login");
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [authError, setAuthError] = useState("");

  const [googleScriptReady, setGoogleScriptReady] = useState(false);

  const hasGoogleClientId =
    Boolean(GOOGLE_CLIENT_ID) && !GOOGLE_CLIENT_ID.includes("your_google_client_id");

  const handleGoogleLogin = () => {
    setAuthError("");
    if (!hasGoogleClientId) {
      const msg =
        "Add VITE_GOOGLE_CLIENT_ID in frontend/.env and GOOGLE_CLIENT_ID in backend/.env to enable Continue with Google.";
      setAuthError(msg);
      toast.info(msg);
      return;
    }

    const oauth2 = window.google?.accounts?.oauth2;
    if (!oauth2?.initTokenClient) {
      const msg = "Google Sign-In is still loading. Please try again in a moment.";
      setAuthError(msg);
      toast.error(msg);
      return;
    }

    try {
      const client = oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: "openid email profile",
        error_callback: (err) => {
          const msg =
            err?.type === "popup_closed"
              ? "Google sign-in popup was closed before finishing."
              : err?.type === "popup_failed_to_open"
              ? "Browser blocked the Google sign-in popup. Please allow popups and try again."
              : "Google sign-in could not be completed.";
          setAuthError(msg);
          toast.error(msg);
        },
        callback: async (tokenResponse) => {
          if (tokenResponse?.error || !tokenResponse?.access_token) {
            const msg = "Google sign-in was cancelled or failed.";
            setAuthError(msg);
            toast.error(msg);
            return;
          }
          setLoading(true);
          try {
            const res = await axios.post(`${backend_url}/api/user/google`, {
              accessToken: tokenResponse.access_token,
            });
            if (res.data.success && res.data.token) {
              setToken(res.data.token);
              localStorage.setItem("token", res.data.token);
              toast.success("Signed in with Google");
            } else {
              const msg = res.data.message || "Google sign-in failed";
              setAuthError(msg);
              toast.error(msg);
            }
          } catch (error) {
            const msg =
              error?.response?.data?.message || error.message || "Google sign-in failed";
            setAuthError(msg);
            toast.error(msg);
          } finally {
            setLoading(false);
          }
        },
      });
      client.requestAccessToken({ prompt: "select_account" });
    } catch (err) {
      console.error("Google OAuth error:", err);
      const msg = "Unable to open Google sign-in.";
      setAuthError(msg);
      toast.error(msg);
    }
  };

  // Load Google Identity Services script if Client ID is configured
  useEffect(() => {
    if (!hasGoogleClientId) return;
    if (window.google?.accounts?.oauth2) {
      setGoogleScriptReady(true);
      return;
    }

    const markReadyWhenLoaded = () => {
      if (window.google?.accounts?.oauth2) {
        setGoogleScriptReady(true);
      }
    };

    const existing = document.getElementById("google-gsi-script");
    if (existing) {
      existing.addEventListener("load", markReadyWhenLoaded, { once: true });
      const checkTimer = setTimeout(markReadyWhenLoaded, 500);
      return () => clearTimeout(checkTimer);
    }

    const script = document.createElement("script");
    script.id = "google-gsi-script";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = markReadyWhenLoaded;
    document.head.appendChild(script);
  }, [hasGoogleClientId]);

  // Countdown for OTP resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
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
        if (res.data.requiresOtp) {
          setOtpEmail(res.data.email || email.trim().toLowerCase());
          setOtpPurpose(
            res.data.otpPurpose || (currentState === "Sign up" ? "register" : "login")
          );
          setOtpCode("");
          setOtpStep(true);
          setResendCooldown(45);
          toast.success(res.data.message || "Verification code sent to your email");
        } else if (res.data.token) {
          setToken(res.data.token);
          localStorage.setItem("token", res.data.token);
          toast.success(
            currentState === "Log in"
              ? "Welcome back to DivineKarts"
              : "Account created successfully"
          );
        }
      } else {
        if (res.data.waitSeconds) {
          setResendCooldown(res.data.waitSeconds);
        }
        setAuthError(res.data.message || "Sign in failed");
        toast.error(res.data.message);
      }
    } catch (error) {
      const msg = error?.response?.data?.message || error.message;
      setAuthError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setAuthError("");
    const cleanedOtp = otpCode.replace(/\D/g, "").slice(0, 6);
    if (cleanedOtp.length !== 6) {
      const msg = "Please enter the 6-digit verification code.";
      setAuthError(msg);
      toast.error(msg);
      return;
    }
    setLoading(true);
    try {
      const verifyEndpoint =
        otpPurpose === "register"
          ? "/api/user/register/verify-otp"
          : "/api/user/login/verify-otp";
      const res = await axios.post(`${backend_url}${verifyEndpoint}`, {
        email: otpEmail,
        otp: cleanedOtp,
      });
      if (res.data.success && res.data.token) {
        setToken(res.data.token);
        localStorage.setItem("token", res.data.token);
        toast.success(
          otpPurpose === "register"
            ? "Account created & verified!"
            : "Welcome back to DivineKarts"
        );
      } else {
        const msg = res.data.message || "Invalid verification code";
        setAuthError(msg);
        toast.error(msg);
      }
    } catch (error) {
      const msg = error?.response?.data?.message || error.message;
      setAuthError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;
    setAuthError("");
    setLoading(true);
    try {
      const resendEndpoint =
        otpPurpose === "register"
          ? "/api/user/register/resend-otp"
          : "/api/user/login/resend-otp";
      const res = await axios.post(`${backend_url}${resendEndpoint}`, {
        email: otpEmail,
      });
      if (res.data.success) {
        setResendCooldown(45);
        toast.success(res.data.message || "Fresh verification code sent");
      } else {
        if (res.data.waitSeconds) setResendCooldown(res.data.waitSeconds);
        const msg = res.data.message || "Could not resend verification code";
        setAuthError(msg);
        toast.error(msg);
      }
    } catch (error) {
      const msg = error?.response?.data?.message || error.message;
      setAuthError(msg);
      toast.error(msg);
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
          {otpStep ? (
            <div>
              <div className="mb-6">
                <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#896447] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#38251B]" />
                  Email Verification
                </p>
                <h1 className="font-editorial text-3xl font-medium text-[#211A15] mt-1">
                  Enter Verification Code
                </h1>
                <p className="text-xs text-[#694630] mt-2 leading-relaxed">
                  We sent a 6-digit verification code to{" "}
                  <strong className="text-[#211A15]">{otpEmail}</strong>.{" "}
                  {otpPurpose === "register"
                    ? "Enter it below to verify your email and create your account."
                    : "Enter it below to complete your sign-in."}
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-crest uppercase tracking-[0.18em] text-[#4A2E22] mb-1.5">
                    6-Digit OTP Code
                  </label>
                  <input
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    value={otpCode}
                    required
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    className="w-full px-3.5 py-3 bg-[#F5F0E5] border border-[#896447] text-center text-2xl font-mono tracking-[0.45em] text-[#211A15] outline-none focus:border-[#38251B]"
                    type="text"
                    placeholder="000000"
                  />
                </div>

                <div className="flex items-center justify-between text-xs pt-1 text-[#694630]">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpStep(false);
                      setOtpCode("");
                      setAuthError("");
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[#38251B] hover:text-[#AD8A50] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Log in
                  </button>

                  <button
                    type="button"
                    disabled={resendCooldown > 0 || loading}
                    onClick={handleResendOtp}
                    className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                      resendCooldown > 0
                        ? "text-[#896447] cursor-not-allowed"
                        : "text-[#38251B] hover:text-[#AD8A50] underline"
                    }`}
                  >
                    <RefreshCw className="w-3 h-3" />
                    {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
                  </button>
                </div>

                {authError && (
                  <div className="px-3.5 py-2.5 bg-[#F5E6DF] border border-[#9E3A2B] text-xs text-[#6B1D14] leading-relaxed break-words">
                    {authError}
                  </div>
                )}

                <div className="pt-4">
                  <WoodenButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    hanging
                    withClasp={false}
                    disabled={loading}
                    className="w-full"
                  >
                    {loading
                      ? "Verifying..."
                      : otpPurpose === "register"
                      ? "Verify & Create Account"
                      : "Verify & Log In"}
                  </WoodenButton>
                </div>
              </form>
            </div>
          ) : (
            <div>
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
                  <span>
                    {currentState === "Log in"
                      ? "Protected with Email OTP"
                      : "Quick & secure signup"}
                  </span>
                  {currentState === "Log in" ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentState("Sign up");
                        setAuthError("");
                      }}
                      className="font-semibold text-[#38251B] hover:text-[#AD8A50] underline cursor-pointer"
                    >
                      Create new account
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentState("Log in");
                        setAuthError("");
                      }}
                      className="font-semibold text-[#38251B] hover:text-[#AD8A50] underline cursor-pointer"
                    >
                      Already have an account? Log in
                    </button>
                  )}
                </div>

                {authError && (
                  <div className="px-3.5 py-2.5 bg-[#F5E6DF] border border-[#9E3A2B] text-xs text-[#6B1D14] leading-relaxed break-words">
                    {authError}
                  </div>
                )}

                <div className="pt-4">
                  <WoodenButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    hanging
                    withClasp={false}
                    disabled={loading}
                    className="w-full"
                  >
                    {loading
                      ? "Please wait..."
                      : currentState === "Log in"
                      ? "Login"
                      : "Create Account"}
                  </WoodenButton>
                </div>
              </form>

              <div className="mt-7 mb-5 flex items-center gap-3">
                <div className="h-[1px] flex-1 bg-[#896447]/60" />
                <span className="px-3 py-0.5 bg-[#E9DDC7] border border-[#C8B394] font-crest text-[11px] font-semibold tracking-[0.22em] uppercase text-[#38251B]">
                  Or
                </span>
                <div className="h-[1px] flex-1 bg-[#896447]/60" />
              </div>

              <WoodenButton
                type="button"
                variant="secondary"
                size="lg"
                withClasp={false}
                disabled={loading}
                onClick={handleGoogleLogin}
                className="w-full"
              >
                <GoogleIcon />
                <span>
                  {currentState === "Sign up"
                    ? "Sign up with Google"
                    : "Continue with Google"}
                </span>
              </WoodenButton>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
