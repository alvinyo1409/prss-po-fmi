import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "./admin";
import { getSupabaseEnv } from "./config";

export async function createClient() {
  const { url, anonKey } = getSupabaseEnv();

  if (!url || !anonKey) {
    throw new Error(
      "Konfigurasi Supabase belum lengkap (NEXT_PUBLIC_SUPABASE_URL dan key publik diperlukan)."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Dipanggil dari Server Component; refresh cookie ditangani oleh proxy.js
        }
      },
    },
  });
}

export async function getVerifiedClaims() {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey) {
    return { supabase: null, claims: null };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    return { supabase, claims: null };
  }

  return { supabase, claims: data.claims };
}

export async function requireAuthenticatedDb() {
  const { supabase, claims } = await getVerifiedClaims();
  if (!claims) {
    return {
      claims: null,
      db: null,
      errorResponse: NextResponse.json(
        { ok: false, error: "Unauthorized. Silakan login terlebih dahulu." },
        { status: 401 }
      ),
    };
  }

  const db = getSupabaseAdmin() || supabase;
  if (!db) {
    return {
      claims,
      db: null,
      errorResponse: NextResponse.json(
        { ok: false, error: "Koneksi Supabase belum dikonfigurasi." },
        { status: 500 }
      ),
    };
  }

  return { claims, db, errorResponse: null };
}
