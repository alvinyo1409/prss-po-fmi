import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { getSafeNextPath } from "@/lib/supabase/auth-redirect";
import { getSupabaseEnv } from "@/lib/supabase/config";

const PUBLIC_PATHS = new Set([
  "/login",
  "/auth/confirm",
  "/auth/auth-code-error",
  "/auth/signout",
]);

function isPublicPath(pathname) {
  return PUBLIC_PATHS.has(pathname);
}

function copyCookiesAndCacheHeaders(sourceResponse, targetResponse) {
  for (const cookie of sourceResponse.cookies.getAll()) {
    targetResponse.cookies.set(cookie);
  }
  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = sourceResponse.headers.get(header);
    if (value) {
      targetResponse.headers.set(header, value);
    }
  }
  return targetResponse;
}

export async function proxy(request) {
  const { url, anonKey } = getSupabaseEnv();
  const { pathname, search, origin } = request.nextUrl;

  let supabaseResponse = NextResponse.next({ request });

  if (!url || !anonKey) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { ok: false, error: "Konfigurasi Supabase belum tersedia." },
        { status: 500 }
      );
    }
    return supabaseResponse;
  }

  let cacheHeaders = {};

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        if (headers && Object.keys(headers).length > 0) {
          cacheHeaders = { ...cacheHeaders, ...headers };
        }
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
        Object.entries(cacheHeaders).forEach(([key, value]) => {
          supabaseResponse.headers.set(key, value);
        });
      },
    },
  });

  // Verifikasi signature JWT & refresh token jika mendekati kedaluwarsa
  const { data, error } = await supabase.auth.getClaims();
  const isAuthenticated = !error && Boolean(data?.claims);

  if (!isAuthenticated) {
    if (pathname.startsWith("/api/")) {
      return copyCookiesAndCacheHeaders(
        supabaseResponse,
        NextResponse.json(
          { ok: false, error: "Unauthorized. Silakan login terlebih dahulu." },
          { status: 401 }
        )
      );
    }

    if (!isPublicPath(pathname)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.search = "";
      const nextTarget = getSafeNextPath(`${pathname}${search}`, origin);
      if (nextTarget !== "/") {
        loginUrl.searchParams.set("next", nextTarget);
      }
      return copyCookiesAndCacheHeaders(
        supabaseResponse,
        NextResponse.redirect(loginUrl)
      );
    }

    return supabaseResponse;
  }

  if (pathname === "/login") {
    const nextPath = getSafeNextPath(
      request.nextUrl.searchParams.get("next"),
      origin
    );
    const redirectUrl = new URL(nextPath, origin);
    return copyCookiesAndCacheHeaders(
      supabaseResponse,
      NextResponse.redirect(redirectUrl)
    );
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
