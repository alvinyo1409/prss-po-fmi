import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export const getSupabaseAdmin = () => {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) return null;

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};

export function getServerDb() {
  const db = (process.env.SUPABASE_SERVICE_ROLE_KEY ? getSupabaseAdmin() : null) || supabase;

  if (!db) {
    return {
      db: null,
      errorResponse: NextResponse.json(
        { ok: false, error: "Layanan belum siap. Silakan hubungi tim admin." },
        { status: 500 }
      ),
    };
  }

  return { db, errorResponse: null };
}
