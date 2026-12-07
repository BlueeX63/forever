import { emitStoreEvent } from "./events.js";

const NOTIF_SETTINGS_ID = "admin_notifications";

export const fetchAdminNotifications = async (supabase) => {
  const { data, error } = await supabase
    .from("site_settings")
    .select("data")
    .eq("id", NOTIF_SETTINGS_ID)
    .maybeSingle();

  if (error || !data?.data?.items) {
    return [];
  }
  return Array.isArray(data.data.items) ? data.data.items : [];
};

export const saveAdminNotifications = async (supabase, items) => {
  const trimmed = items.slice(0, 100);
  const { error } = await supabase.from("site_settings").upsert({
    id: NOTIF_SETTINGS_ID,
    data: { items: trimmed },
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
  emitStoreEvent("notifications_changed", { count: trimmed.length });
  return trimmed;
};

export const pushAdminNotification = async (
  supabase,
  { type, orderId, title, message, meta = {} }
) => {
  try {
    const existing = await fetchAdminNotifications(supabase);
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type,
      orderId,
      title,
      message,
      meta,
      read: false,
      createdAt: Date.now(),
    };
    await saveAdminNotifications(supabase, [entry, ...existing]);
  } catch (err) {
    console.warn("[DivineKarts] Failed to record notification:", err.message);
  }
};
