import { emitStoreEvent } from "./events.js";

const MESSAGES_SETTINGS_ID = "contact_messages";

export const fetchContactMessages = async (supabase) => {
  const { data, error } = await supabase
    .from("site_settings")
    .select("data")
    .eq("id", MESSAGES_SETTINGS_ID)
    .maybeSingle();

  if (error || !data?.data?.items) {
    return [];
  }
  return Array.isArray(data.data.items) ? data.data.items : [];
};

export const saveContactMessages = async (supabase, items) => {
  const trimmed = items.slice(0, 200);
  const { error } = await supabase.from("site_settings").upsert({
    id: MESSAGES_SETTINGS_ID,
    data: { items: trimmed },
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
  emitStoreEvent("messages_changed", { count: trimmed.length });
  return trimmed;
};
