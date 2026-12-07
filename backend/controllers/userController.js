import crypto from "crypto";
import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { assertSupabase } from "../config/supabase.js";
import { mapUserProfile } from "../utils/mappers.js";
import { emitStoreEvent } from "../utils/events.js";
import {
  createOtp,
  clearOtp,
  verifyOtpCode,
  getPendingOtpMeta,
  createLoginOtp,
  clearLoginOtp,
  verifyLoginOtpCode,
  sendBrevoOtpEmail,
} from "../utils/otp.js";

const issueUserToken = (userId) =>
  jwt.sign({ id: userId, role: "customer" }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

const issueAdminToken = (email) =>
  jwt.sign({ email, role: "admin" }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });

const safeCompare = (a, b) => {
  const hashA = crypto.createHash("sha256").update(String(a || "")).digest();
  const hashB = crypto.createHash("sha256").update(String(b || "")).digest();
  return crypto.timingSafeEqual(hashA, hashB);
};

// Route for user login (Step 1: validate password, send Brevo OTP)
const loginUser = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { email, password } = req.body;
    const cleanEmail = String(email || "").toLowerCase().trim();

    if (!validator.isEmail(cleanEmail) || !password) {
      return res.json({ success: false, message: "Please enter a valid email and password." });
    }

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (error) throw error;
    if (!user) {
      return res.json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res.json({ success: false, message: "Invalid email or password" });
    }

    const otpResult = createLoginOtp(cleanEmail);
    if (!otpResult.ok) {
      return res.json({
        success: false,
        cooldown: true,
        waitSeconds: otpResult.waitSeconds,
        message: `Please wait ${otpResult.waitSeconds}s before requesting another code.`,
      });
    }

    const emailStatus = await sendBrevoOtpEmail({
      email: user.email,
      name: user.name,
      otp: otpResult.otp,
    });

    if (!emailStatus.ok) {
      clearLoginOtp(cleanEmail);
      return res.json({ success: false, message: emailStatus.message });
    }

    res.json({
      success: true,
      requiresOtp: true,
      email: user.email,
      expiresInSeconds: otpResult.expiresInSeconds,
      message: "Verification code sent to your email.",
    });
  } catch (error) {
    console.error("Login error:", error?.message || error);
    res.status(500).json({ success: false, message: "Unable to process sign-in right now." });
  }
};

// Route for user login Step 2: verify 6-digit OTP and issue JWT
const verifyLoginOtp = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const cleanEmail = String(req.body?.email || "").toLowerCase().trim();
    const otp = String(req.body?.otp || "").trim();

    if (!validator.isEmail(cleanEmail) || !/^\d{6}$/.test(otp)) {
      return res.json({
        success: false,
        message: "Please enter a valid email and 6-digit verification code.",
      });
    }

    const verification = verifyLoginOtpCode(cleanEmail, otp);
    if (!verification.valid) {
      return res.json({ success: false, message: verification.message });
    }

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (error) throw error;
    if (!user) {
      return res.json({ success: false, message: "Account not found." });
    }

    const token = issueUserToken(user.id);
    res.json({ success: true, token, user: mapUserProfile(user) });
  } catch (error) {
    console.error("Verify OTP error:", error?.message || error);
    res.status(500).json({ success: false, message: "Verification failed. Please try again." });
  }
};

// Route to resend login OTP via Brevo
const resendLoginOtp = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const cleanEmail = String(req.body?.email || "").toLowerCase().trim();

    if (!validator.isEmail(cleanEmail)) {
      return res.json({ success: false, message: "Please provide a valid email address." });
    }

    const { data: user, error } = await supabase
      .from("users")
      .select("id, name, email")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (error) throw error;
    if (!user) {
      return res.json({ success: false, message: "Account not found." });
    }

    const otpResult = createLoginOtp(cleanEmail);
    if (!otpResult.ok) {
      return res.json({
        success: false,
        cooldown: true,
        waitSeconds: otpResult.waitSeconds,
        message: `Please wait ${otpResult.waitSeconds}s before requesting another code.`,
      });
    }

    const emailStatus = await sendBrevoOtpEmail({
      email: user.email,
      name: user.name,
      otp: otpResult.otp,
    });

    if (!emailStatus.ok) {
      clearLoginOtp(cleanEmail);
      return res.json({ success: false, message: emailStatus.message });
    }

    res.json({
      success: true,
      email: user.email,
      expiresInSeconds: otpResult.expiresInSeconds,
      message: "A fresh verification code has been sent to your email.",
    });
  } catch (error) {
    console.error("Resend OTP error:", error?.message || error);
    res.status(500).json({ success: false, message: "Could not resend verification code." });
  }
};

// Route for Continue with Google (supports GIS ID token & OAuth2 access token)
const googleAuth = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const idToken = String(req.body?.credential || req.body?.idToken || "").trim();
    const accessToken = String(req.body?.accessToken || "").trim();
    const googleClientId = (process.env.GOOGLE_CLIENT_ID || "").trim();

    if (!googleClientId || googleClientId.includes("your_google_client_id")) {
      return res.json({
        success: false,
        message:
          "Google Sign-In is not configured yet. Please add GOOGLE_CLIENT_ID in backend/.env.",
      });
    }

    if (!idToken && !accessToken) {
      return res.json({ success: false, message: "Missing Google credential token." });
    }

    let payload = null;

    if (idToken) {
      const verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
        { signal: AbortSignal.timeout(8000) }
      );

      if (!verifyRes.ok) {
        return res.status(401).json({
          success: false,
          message: "Google credential verification failed.",
        });
      }

      const tokenPayload = await verifyRes.json();
      const validIssuer =
        tokenPayload.iss === "https://accounts.google.com" ||
        tokenPayload.iss === "accounts.google.com";
      const emailVerified =
        tokenPayload.email_verified === true || tokenPayload.email_verified === "true";
      const notExpired = Number(tokenPayload.exp || 0) * 1000 > Date.now();

      if (!validIssuer || tokenPayload.aud !== googleClientId || !emailVerified || !notExpired) {
        return res.status(401).json({
          success: false,
          message: "Invalid or expired Google account token.",
        });
      }
      payload = tokenPayload;
    } else {
      const [infoRes, userRes] = await Promise.all([
        fetch(
          `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`,
          { signal: AbortSignal.timeout(8000) }
        ),
        fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${accessToken}` },
          signal: AbortSignal.timeout(8000),
        }),
      ]);

      if (!infoRes.ok || !userRes.ok) {
        return res.status(401).json({
          success: false,
          message: "Google access verification failed.",
        });
      }

      const tokenInfo = await infoRes.json();
      const userInfo = await userRes.json();
      const matchingClient =
        tokenInfo.aud === googleClientId || tokenInfo.azp === googleClientId;
      const notExpired = Number(tokenInfo.expires_in || 0) > 0;
      const emailVerified =
        userInfo.email_verified === true || userInfo.email_verified === "true";

      if (!matchingClient || !notExpired || !emailVerified) {
        return res.status(401).json({
          success: false,
          message: "Invalid or expired Google session.",
        });
      }
      payload = userInfo;
    }

    const cleanEmail = String(payload.email || "").toLowerCase().trim();
    if (!validator.isEmail(cleanEmail)) {
      return res.json({ success: false, message: "Google account did not return a valid email." });
    }

    const { data: existingUser, error: findErr } = await supabase
      .from("users")
      .select("*")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (findErr) throw findErr;

    let user = existingUser;
    if (!user) {
      const randomPassword = crypto.randomBytes(32).toString("hex");
      const hashedPassword = await bcrypt.hash(randomPassword, 10);
      const cleanName = String(payload.name || cleanEmail.split("@")[0] || "Patron")
        .trim()
        .slice(0, 80);

      const { data: created, error: insertErr } = await supabase
        .from("users")
        .insert({
          name: cleanName,
          email: cleanEmail,
          password: hashedPassword,
          cart_data: {},
          wishlist: [],
          addresses: [],
        })
        .select("*")
        .single();

      if (insertErr) throw insertErr;
      user = created;
      emitStoreEvent("customers_changed", { action: "register" });
    }

    const token = issueUserToken(user.id);
    res.json({ success: true, token, user: mapUserProfile(user) });
  } catch (error) {
    console.error("Google auth error:", error?.message || error);
    res.status(500).json({ success: false, message: "Google sign-in failed. Please try again." });
  }
};

// Route for user registration (Step 1: validate input, send Brevo OTP)
const registerUser = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { name, email, password } = req.body;
    const cleanEmail = String(email || "").toLowerCase().trim();
    const cleanName = String(name || "Patron").trim().slice(0, 80);

    if (!validator.isEmail(cleanEmail)) {
      return res.json({
        success: false,
        message: "Please enter a valid email address",
      });
    }
    if (!password || String(password).length < 8) {
      return res.json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const { data: exist, error: existErr } = await supabase
      .from("users")
      .select("id")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (existErr) throw existErr;
    if (exist) {
      return res.json({ success: false, message: "User already exists. Please log in." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(String(password), salt);

    const otpResult = createOtp("register", cleanEmail, {
      name: cleanName,
      hashedPassword,
    });
    if (!otpResult.ok) {
      return res.json({
        success: false,
        cooldown: true,
        waitSeconds: otpResult.waitSeconds,
        message: `Please wait ${otpResult.waitSeconds}s before requesting another code.`,
      });
    }

    const emailStatus = await sendBrevoOtpEmail({
      email: cleanEmail,
      name: cleanName,
      otp: otpResult.otp,
    });

    if (!emailStatus.ok) {
      clearOtp("register", cleanEmail);
      return res.json({ success: false, message: emailStatus.message });
    }

    res.json({
      success: true,
      requiresOtp: true,
      otpPurpose: "register",
      email: cleanEmail,
      expiresInSeconds: otpResult.expiresInSeconds,
      message: "Verification code sent to your email.",
    });
  } catch (error) {
    console.error("Register error:", error?.message || error);
    res.status(500).json({ success: false, message: "Could not complete registration." });
  }
};

// Route for user registration Step 2: verify OTP and create account
const verifyRegisterOtp = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const cleanEmail = String(req.body?.email || "").toLowerCase().trim();
    const otp = String(req.body?.otp || "").trim();

    if (!validator.isEmail(cleanEmail) || !/^\d{6}$/.test(otp)) {
      return res.json({
        success: false,
        message: "Please enter a valid email and 6-digit verification code.",
      });
    }

    const verification = verifyOtpCode("register", cleanEmail, otp);
    if (!verification.valid) {
      return res.json({ success: false, message: verification.message });
    }

    const pending = verification.meta;
    if (!pending?.hashedPassword) {
      return res.json({
        success: false,
        message: "Registration session expired. Please submit the form again.",
      });
    }

    const { data: exist, error: existErr } = await supabase
      .from("users")
      .select("id")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (existErr) throw existErr;
    if (exist) {
      return res.json({ success: false, message: "User already exists. Please log in." });
    }

    const { data: user, error: insertErr } = await supabase
      .from("users")
      .insert({
        name: pending.name || "Patron",
        email: cleanEmail,
        password: pending.hashedPassword,
        cart_data: {},
        wishlist: [],
        addresses: [],
      })
      .select("*")
      .single();

    if (insertErr) throw insertErr;

    emitStoreEvent("customers_changed", { action: "register" });
    const token = issueUserToken(user.id);
    res.json({ success: true, token, user: mapUserProfile(user) });
  } catch (error) {
    console.error("Verify Register OTP error:", error?.message || error);
    res.status(500).json({ success: false, message: "Verification failed. Please try again." });
  }
};

// Route to resend registration OTP via Brevo
const resendRegisterOtp = async (req, res) => {
  try {
    const cleanEmail = String(req.body?.email || "").toLowerCase().trim();
    if (!validator.isEmail(cleanEmail)) {
      return res.json({ success: false, message: "Please provide a valid email address." });
    }

    const pending = getPendingOtpMeta("register", cleanEmail);
    if (!pending) {
      return res.json({
        success: false,
        message: "Registration session expired. Please fill the sign-up form again.",
      });
    }

    const otpResult = createOtp("register", cleanEmail, pending);
    if (!otpResult.ok) {
      return res.json({
        success: false,
        cooldown: true,
        waitSeconds: otpResult.waitSeconds,
        message: `Please wait ${otpResult.waitSeconds}s before requesting another code.`,
      });
    }

    const emailStatus = await sendBrevoOtpEmail({
      email: cleanEmail,
      name: pending.name,
      otp: otpResult.otp,
    });

    if (!emailStatus.ok) {
      return res.json({ success: false, message: emailStatus.message });
    }

    res.json({
      success: true,
      email: cleanEmail,
      expiresInSeconds: otpResult.expiresInSeconds,
      message: "A fresh verification code has been sent to your email.",
    });
  } catch (error) {
    console.error("Resend Register OTP error:", error?.message || error);
    res.status(500).json({ success: false, message: "Could not resend verification code." });
  }
};

// Route for admin login
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.json({ success: false, message: "All fields are required" });
    }

    const adminEmail = process.env.ADMIN_EMAIL || "";
    const adminPassword = process.env.ADMIN_PASSWORD || "";
    if (!adminEmail || !adminPassword) {
      return res.status(500).json({ success: false, message: "Admin credentials not configured." });
    }

    if (!safeCompare(email, adminEmail) || !safeCompare(password, adminPassword)) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    const token = issueAdminToken(adminEmail);
    res.json({ success: true, token });
  } catch (error) {
    console.error("Admin login error:", error?.message || error);
    res.status(500).json({ success: false, message: "Admin login failed." });
  }
};

// Fetch authenticated user's profile
const getUserProfile = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const userId = req.userId || req.body.userId;

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) throw error;
    res.json({ success: true, user: mapUserProfile(user) });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Update authenticated user's profile & saved addresses
const updateUserProfile = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const userId = req.userId || req.body.userId;
    const { name, phone, addresses } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (phone !== undefined) updates.phone = String(phone).trim();
    if (Array.isArray(addresses)) updates.addresses = addresses;

    const { data: user, error } = await supabase
      .from("users")
      .update(updates)
      .eq("id", userId)
      .select("*")
      .single();

    if (error) throw error;
    emitStoreEvent("customers_changed", { action: "profile" });
    res.json({
      success: true,
      message: "Profile updated",
      user: mapUserProfile(user),
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Toggle wishlist item for authenticated user
const toggleWishlist = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const userId = req.userId || req.body.userId;
    const { productId } = req.body;

    const { data: user, error: fetchErr } = await supabase
      .from("users")
      .select("wishlist")
      .eq("id", userId)
      .single();

    if (fetchErr) throw fetchErr;
    const current = Array.isArray(user.wishlist) ? user.wishlist : [];
    const exists = current.includes(productId);
    const updated = exists
      ? current.filter((id) => id !== productId)
      : [...current, productId];

    const { error: updateErr } = await supabase
      .from("users")
      .update({ wishlist: updated })
      .eq("id", userId);

    if (updateErr) throw updateErr;
    res.json({
      success: true,
      wishlist: updated,
      added: !exists,
      message: !exists ? "Saved to sacred wishlist" : "Removed from wishlist",
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Admin: list customers with order counts
const listCustomers = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { data: users, error } = await supabase
      .from("users")
      .select("id, name, email, phone, addresses, wishlist, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json({
      success: true,
      customers: (users || []).map((u) => ({
        _id: u.id,
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone || "",
        addresses: u.addresses || [],
        wishlistCount: Array.isArray(u.wishlist) ? u.wishlist.length : 0,
        createdAt: u.created_at,
      })),
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export {
  loginUser,
  verifyLoginOtp,
  resendLoginOtp,
  googleAuth,
  registerUser,
  verifyRegisterOtp,
  resendRegisterOtp,
  adminLogin,
  getUserProfile,
  updateUserProfile,
  toggleWishlist,
  listCustomers,
};
