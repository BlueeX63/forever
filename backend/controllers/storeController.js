import { assertSupabase, isSupabaseConfigured } from "../config/supabase.js";
import { emitStoreEvent } from "../utils/events.js";
import {
  fetchAdminNotifications,
  saveAdminNotifications,
  pushAdminNotification,
} from "../utils/notifications.js";
import {
  fetchContactMessages,
  saveContactMessages,
} from "../utils/messages.js";

const DEFAULT_SETTINGS = {
  brandName: "DivineKarts",
  tagline: "Where Divinity Meets Timeless Craftsmanship",
  announcementText:
    "Free protective packaging on all spiritual idols, lamps & wooden decor",
  heroEyebrow: "HANDCRAFTED IN INDIA • ROYAL SPIRITUAL DECOR",
  heroHeadline: "Timeless Sacred Craft",
  heroSubheadline:
    "Hand-carved wooden altars, pure brass temple lamps, and incense holders made by skilled Indian artisans for your home and prayer room.",
  heroPrimaryCta: "Shop Collection",
  heroSecondaryCta: "About Us",
  shippingFee: 10,
  freeShippingThreshold: 250,
  supportEmail: "concierge@divinekarts.com",
  supportPhone: "+91 141 402 8890",
  atelierAddress:
    "Haveli No. 14, Johari Bazaar Heritage Lane, Jaipur 302003, India",
};

const PUBLIC_COUPONS_KEY = "public_coupons";

const getPublicCouponCodes = async (supabase) => {
  const { data } = await supabase
    .from("site_settings")
    .select("data")
    .eq("id", PUBLIC_COUPONS_KEY)
    .maybeSingle();

  if (Array.isArray(data?.data?.codes)) {
    return data.data.codes.map((c) => String(c).toUpperCase());
  }
  return [];
};

const savePublicCouponCodes = async (supabase, codes) => {
  const unique = Array.from(
    new Set(codes.map((c) => String(c).trim().toUpperCase()).filter(Boolean))
  );
  await supabase.from("site_settings").upsert({
    id: PUBLIC_COUPONS_KEY,
    data: { codes: unique },
    updated_at: new Date().toISOString(),
  });
  return unique;
};

// Coupons (Admin)
export const listCoupons = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const [{ data, error }, publicCodes] = await Promise.all([
      supabase
        .from("coupons")
        .select("*")
        .order("created_at", { ascending: false }),
      getPublicCouponCodes(supabase),
    ]);
    if (error) throw error;
    const enriched = (data || []).map((c) => ({
      ...c,
      isPublic: publicCodes.includes(String(c.code).toUpperCase()),
    }));
    res.json({ success: true, coupons: enriched });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Public Coupons (Storefront)
export const listPublicCoupons = async (req, res) => {
  try {
    if (!isSupabaseConfigured) {
      return res.json({ success: true, coupons: [] });
    }
    const supabase = assertSupabase();
    const [{ data, error }, publicCodes] = await Promise.all([
      supabase
        .from("coupons")
        .select("id, code, discount_percent, min_order, description, active")
        .eq("active", true)
        .order("created_at", { ascending: false }),
      getPublicCouponCodes(supabase),
    ]);
    if (error) throw error;
    const visible = (data || []).filter((c) =>
      publicCodes.includes(String(c.code).toUpperCase())
    );
    res.json({ success: true, coupons: visible });
  } catch (error) {
    res.json({ success: false, message: error.message, coupons: [] });
  }
};

export const createCoupon = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { code, discountPercent, minOrder, description, isPublic } = req.body;
    const cleanCode = String(code || "").trim().toUpperCase();
    if (!cleanCode || !discountPercent) {
      return res.json({
        success: false,
        message: "Code and discount percentage are required",
      });
    }

    const { data, error } = await supabase
      .from("coupons")
      .insert({
        code: cleanCode,
        discount_percent: Number(discountPercent),
        min_order: Number(minOrder || 0),
        description: description || "",
        active: true,
      })
      .select("*")
      .single();

    if (error) throw error;

    const currentPublic = await getPublicCouponCodes(supabase);
    const nextPublic = isPublic
      ? [...currentPublic, cleanCode]
      : currentPublic.filter((c) => c !== cleanCode);
    await savePublicCouponCodes(supabase, nextPublic);

    emitStoreEvent("coupons_changed", { action: "create" });
    res.json({
      success: true,
      coupon: { ...data, isPublic: Boolean(isPublic) },
      message: isPublic
        ? "Public coupon created and displayed on storefront"
        : "Private coupon created (hidden from storefront, works at checkout)",
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const toggleCoupon = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { id, active } = req.body;
    const { error } = await supabase
      .from("coupons")
      .update({ active: Boolean(active) })
      .eq("id", id);
    if (error) throw error;
    emitStoreEvent("coupons_changed", { action: "toggle" });
    res.json({ success: true, message: "Coupon status updated" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const toggleCouponPublic = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { code, isPublic } = req.body;
    const cleanCode = String(code || "").trim().toUpperCase();
    const current = await getPublicCouponCodes(supabase);
    const next = isPublic
      ? [...current, cleanCode]
      : current.filter((c) => c !== cleanCode);
    await savePublicCouponCodes(supabase, next);
    emitStoreEvent("coupons_changed", { action: "visibility", code: cleanCode });
    res.json({
      success: true,
      message: isPublic
        ? "Coupon is now visible on storefront"
        : "Coupon is now private (code-only)",
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const deleteCoupon = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { id } = req.body;
    const { data: existing } = await supabase
      .from("coupons")
      .select("code")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("coupons").delete().eq("id", id);
    if (error) throw error;

    if (existing?.code) {
      const current = await getPublicCouponCodes(supabase);
      await savePublicCouponCodes(
        supabase,
        current.filter((c) => c !== String(existing.code).toUpperCase())
      );
    }

    emitStoreEvent("coupons_changed", { action: "delete" });
    res.json({ success: true, message: "Coupon deleted" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const validateCoupon = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { code, subtotal } = req.body;
    const cleanCode = String(code || "").trim().toUpperCase();
    const { data: coupon, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", cleanCode)
      .eq("active", true)
      .maybeSingle();

    if (error) throw error;
    if (!coupon) {
      return res.json({
        success: false,
        message: "Invalid or expired coupon code",
      });
    }
    if (Number(subtotal) < Number(coupon.min_order || 0)) {
      return res.json({
        success: false,
        message: `Minimum order of ₹${coupon.min_order} required for this code`,
      });
    }

    const discountAmount = Math.round(
      (Number(subtotal) * Number(coupon.discount_percent)) / 100
    );
    res.json({
      success: true,
      coupon,
      discountAmount,
      message: `${coupon.discount_percent}% discount applied`,
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Reviews
export const getProductReviews = async (req, res) => {
  try {
    if (!isSupabaseConfigured) {
      return res.json({ success: true, reviews: [] });
    }
    const supabase = assertSupabase();
    const { productId } = req.params;
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("product_id", productId)
      .eq("approved", true)
      .order("created_at", { ascending: false });
    if (error) throw error;
    res.json({ success: true, reviews: data || [] });
  } catch (error) {
    res.json({ success: false, message: error.message, reviews: [] });
  }
};

export const addProductReview = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const userId = req.userId || req.body.userId;
    const { productId, rating, title, comment } = req.body;

    const { data: user } = await supabase
      .from("users")
      .select("name")
      .eq("id", userId)
      .maybeSingle();

    const { data, error } = await supabase
      .from("reviews")
      .insert({
        product_id: productId,
        user_id: userId,
        user_name: user?.name || "Customer",
        rating: Math.min(5, Math.max(1, Number(rating || 5))),
        title: title || "",
        comment,
        approved: true,
      })
      .select("*")
      .single();

    if (error) throw error;
    emitStoreEvent("reviews_changed", { productId });
    res.json({ success: true, review: data, message: "Review submitted" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const listAllReviews = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    res.json({ success: true, reviews: data || [] });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const moderateReview = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { id, approved, remove } = req.body;
    if (remove) {
      const { error } = await supabase.from("reviews").delete().eq("id", id);
      if (error) throw error;
      emitStoreEvent("reviews_changed", { action: "remove", id });
      return res.json({ success: true, message: "Review removed" });
    }
    const { error } = await supabase
      .from("reviews")
      .update({ approved: Boolean(approved) })
      .eq("id", id);
    if (error) throw error;
    emitStoreEvent("reviews_changed", { action: "moderate", id });
    res.json({ success: true, message: "Review moderation updated" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Site Content & Settings
export const getSiteSettings = async (req, res) => {
  try {
    if (!isSupabaseConfigured) {
      return res.json({ success: true, settings: DEFAULT_SETTINGS });
    }
    const supabase = assertSupabase();
    const { data, error } = await supabase
      .from("site_settings")
      .select("data")
      .eq("id", "main")
      .maybeSingle();

    if (error) {
      return res.json({ success: true, settings: DEFAULT_SETTINGS });
    }
    res.json({
      success: true,
      settings: { ...DEFAULT_SETTINGS, ...(data?.data || {}) },
    });
  } catch {
    res.json({ success: true, settings: DEFAULT_SETTINGS });
  }
};

export const updateSiteSettings = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const settings = req.body.settings || req.body;
    const { data: existingRow } = await supabase
      .from("site_settings")
      .select("data")
      .eq("id", "main")
      .maybeSingle();

    const merged = {
      ...DEFAULT_SETTINGS,
      ...(existingRow?.data || {}),
      ...settings,
    };

    const { data, error } = await supabase
      .from("site_settings")
      .upsert({
        id: "main",
        data: merged,
        updated_at: new Date().toISOString(),
      })
      .select("data")
      .single();

    if (error) throw error;
    emitStoreEvent("settings_changed", data.data);
    res.json({
      success: true,
      settings: data.data,
      message: "Store settings saved",
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Admin Notifications
export const listNotifications = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const notifications = await fetchAdminNotifications(supabase);
    res.json({ success: true, notifications });
  } catch (error) {
    res.json({ success: false, message: error.message, notifications: [] });
  }
};

export const markNotificationsRead = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { id, all } = req.body;
    const current = await fetchAdminNotifications(supabase);
    const updated = current.map((n) =>
      all || n.id === id ? { ...n, read: true } : n
    );
    await saveAdminNotifications(supabase, updated);
    res.json({ success: true, notifications: updated });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Contact Messages (Storefront -> Admin)
export const submitContactMessage = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { name, email, subject, message } = req.body;
    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return res.json({
        success: false,
        message: "Please fill in all fields",
      });
    }

    const existing = await fetchContactMessages(supabase);
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      read: false,
      createdAt: Date.now(),
    };

    await saveContactMessages(supabase, [entry, ...existing]);
    await pushAdminNotification(supabase, {
      type: "contact_message",
      orderId: null,
      title: `New Message from ${entry.name}`,
      message: `${entry.subject} — ${entry.message.slice(0, 100)}`,
      meta: { messageId: entry.id, email: entry.email },
    });

    res.json({
      success: true,
      message: "Thank you! Your message has been sent to our team.",
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const listContactMessages = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const messages = await fetchContactMessages(supabase);
    res.json({ success: true, messages });
  } catch (error) {
    res.json({ success: false, message: error.message, messages: [] });
  }
};

export const markContactMessagesRead = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { id, all } = req.body;
    const current = await fetchContactMessages(supabase);
    const updated = current.map((m) =>
      all || m.id === id ? { ...m, read: true } : m
    );
    await saveContactMessages(supabase, updated);
    res.json({ success: true, messages: updated });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const deleteContactMessages = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { id, clearRead } = req.body;
    const current = await fetchContactMessages(supabase);
    const updated = clearRead
      ? current.filter((m) => !m.read)
      : current.filter((m) => m.id !== id);
    await saveContactMessages(supabase, updated);
    res.json({ success: true, messages: updated });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const deleteNotifications = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { id, clearRead } = req.body;
    const current = await fetchAdminNotifications(supabase);
    const updated = clearRead
      ? current.filter((n) => !n.read)
      : current.filter((n) => n.id !== id);
    await saveAdminNotifications(supabase, updated);
    res.json({ success: true, notifications: updated });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Contact Messages (Storefront -> Admin)
export const submitContactMessage = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { name, email, subject, message } = req.body;
    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return res.json({
        success: false,
        message: "Please fill in all fields",
      });
    }

    const existing = await fetchContactMessages(supabase);
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      read: false,
      createdAt: Date.now(),
    };

    await saveContactMessages(supabase, [entry, ...existing]);
    await pushAdminNotification(supabase, {
      type: "contact_message",
      orderId: null,
      title: `New Message from ${entry.name}`,
      message: `${entry.subject} — ${entry.message.slice(0, 100)}`,
      meta: { messageId: entry.id, email: entry.email },
    });

    res.json({
      success: true,
      message: "Thank you! Your message has been sent to our team.",
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const listContactMessages = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const messages = await fetchContactMessages(supabase);
    res.json({ success: true, messages });
  } catch (error) {
    res.json({ success: false, message: error.message, messages: [] });
  }
};

export const markContactMessagesRead = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { id, all } = req.body;
    const current = await fetchContactMessages(supabase);
    const updated = current.map((m) =>
      all || m.id === id ? { ...m, read: true } : m
    );
    await saveContactMessages(supabase, updated);
    res.json({ success: true, messages: updated });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const deleteContactMessages = async (req, res) => {
  try {
    const supabase = assertSupabase();
    const { id, clearRead } = req.body;
    const current = await fetchContactMessages(supabase);
    const updated = clearRead
      ? current.filter((m) => !m.read)
      : current.filter((m) => m.id !== id);
    await saveContactMessages(supabase, updated);
    res.json({ success: true, messages: updated });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
