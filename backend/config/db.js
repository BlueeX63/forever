import { assertSupabase, isSupabaseConfigured } from "./supabase.js";

const connectDB = async () => {
  if (!isSupabaseConfigured) {
    console.warn(
      "[DivineKarts] Supabase environment variables (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) are not set yet in backend/.env."
    );
    return;
  }

  try {
    const client = assertSupabase();
    const { error } = await client.from("products").select("id").limit(1);
    if (error) {
      console.warn(
        "[DivineKarts] Connected to Supabase, but schema check returned:",
        error.message
      );
      console.warn(
        "[DivineKarts] Ensure backend/supabase/schema.sql has been executed in your Supabase SQL Editor."
      );
    } else {
      console.log("Supabase PostgreSQL connected");
    }
  } catch (err) {
    console.error("[DivineKarts] Supabase connection error:", err.message);
  }
};

export default connectDB;
