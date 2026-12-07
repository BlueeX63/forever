import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
export const isPublishableKeyOnly = Boolean(
  supabaseKey && supabaseKey.startsWith("sb_publishable_")
);

if (isPublishableKeyOnly) {
  console.warn(
    "[DivineKarts] Warning: SUPABASE_SERVICE_ROLE_KEY is set to a publishable key (sb_publishable_...). Backend writes with RLS enabled require the Secret / Service Role key (sb_secret_... or service_role JWT) from Supabase Project Settings -> API."
  );
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : null;

export const assertSupabase = () => {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env and run backend/supabase/schema.sql in your Supabase SQL Editor."
    );
  }
  return supabase;
};
