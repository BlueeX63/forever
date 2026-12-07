import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { assertSupabase } from "../config/supabase.js";
import { mapUserProfile } from "../utils/mappers.js";
import { emitStoreEvent } from "../utils/events.js";

// Route for user login
const loginUser = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { email, password } = req.body;

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", email?.toLowerCase().trim())
      .maybeSingle();

    if (error) throw error;
    if (!user) {
      return res.json({ success: false, message: "User does not exists" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
    res.json({ success: true, token, user: mapUserProfile(user) });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Route for user registration
const registerUser = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { name, email, password } = req.body;
    const cleanEmail = email?.toLowerCase().trim();

    const { data: exist, error: existErr } = await supabase
      .from("users")
      .select("id")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (existErr) throw existErr;
    if (exist) {
      return res.json({ success: false, message: "User already exists" });
    }

    if (!validator.isEmail(cleanEmail || "")) {
      return res.json({
        success: false,
        message: "Please enter a valid email id",
      });
    }
    if (!password || password.length < 8) {
      return res.json({
        success: false,
        message: "Please enter a strong password",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const { data: user, error: insertErr } = await supabase
      .from("users")
      .insert({
        name: name?.trim() || "Patron",
        email: cleanEmail,
        password: hashedPassword,
        cart_data: {},
        wishlist: [],
        addresses: [],
      })
      .select("*")
      .single();

    if (insertErr) throw insertErr;

    emitStoreEvent("customers_changed", { action: "register" });
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
    res.json({ success: true, token, user: mapUserProfile(user) });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Route for admin login
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.json({ success: false, message: "All fields are required" });
    }

    if (
      email !== process.env.ADMIN_EMAIL ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign({ email, password }, process.env.JWT_SECRET);
    res.json({ success: true, token });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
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
  registerUser,
  adminLogin,
  getUserProfile,
  updateUserProfile,
  toggleWishlist,
  listCustomers,
};
