import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./config";

export function createClient() {
  const { url, anonKey } = getSupabaseEnv();

  if (!url || !anonKey) {
    throw new Error(
      "Konfigurasi Supabase belum lengkap (NEXT_PUBLIC_SUPABASE_URL dan key publik diperlukan)."
    );
  }

  return createBrowserClient(url, anonKey);
}
