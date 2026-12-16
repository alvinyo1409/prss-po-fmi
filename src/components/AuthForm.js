"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getSafeNextPath } from "@/lib/supabase/auth-redirect";

function mapAuthError(err) {
  const msg = String(err?.message || "").toLowerCase();
  if (msg.includes("invalid login credentials")) {
    return "Email atau password tidak sesuai. Silakan periksa kembali.";
  }
  if (msg.includes("email not confirmed")) {
    return "Email Anda belum dikonfirmasi. Silakan cek kotak masuk atau folder spam email Anda.";
  }
  if (msg.includes("user already registered") || msg.includes("already been registered")) {
    return "Email ini sudah terdaftar. Silakan masuk menggunakan tab Masuk atau gunakan Lupa Password.";
  }
  if (msg.includes("password should be at least")) {
    return "Password minimal terdiri dari 6 karakter.";
  }
  if (msg.includes("rate limit") || msg.includes("too many requests")) {
    return "Terlalu banyak percobaan. Silakan tunggu beberapa saat sebelum mencoba lagi.";
  }
  return err?.message || "Terjadi kendala saat memproses autentikasi.";
}

export default function AuthForm({ nextPath = "/" }) {
  const router = useRouter();
  const [mode, setMode] = useState("signin"); // "signin" | "signup" | "forgot"
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const switchMode = (newMode) => {
    setMode(newMode);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setErrorMsg("");
    setSuccessMsg("");

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg("Harap masukkan alamat email yang valid.");
      return;
    }

    const supabase = createClient();

    if (mode === "forgot") {
      setLoading(true);
      try {
        const redirectTo = `${window.location.origin}/auth/confirm?next=/auth/update-password`;
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo,
        });
        if (error) {
          setErrorMsg(mapAuthError(error));
          return;
        }
        setSuccessMsg(
          "Tautan reset password telah dikirim jika email terdaftar. Silakan periksa inbox atau folder spam Anda."
        );
      } catch (err) {
        setErrorMsg(mapAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Password minimal 6 karakter.");
      return;
    }

    if (mode === "signup") {
      const cleanName = fullName.replace(/\s+/g, " ").trim();
      if (cleanName.length < 2) {
        setErrorMsg("Harap isi nama lengkap Anda (minimal 2 huruf).");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg("Konfirmasi password tidak cocok.");
        return;
      }

      setLoading(true);
      try {
        const safeNext = getSafeNextPath(nextPath, window.location.origin);
        const emailRedirectTo = `${window.location.origin}/auth/confirm?next=${encodeURIComponent(
          safeNext
        )}`;
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name: cleanName },
            emailRedirectTo,
          },
        });

        if (error) {
          setErrorMsg(mapAuthError(error));
          return;
        }

        if (
          data?.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
        ) {
          setErrorMsg(
            "Email ini sudah terdaftar. Silakan masuk melalui tab Masuk atau reset password jika lupa."
          );
          return;
        }

        if (data?.session) {
          router.replace(safeNext);
          router.refresh();
          return;
        }

        setSuccessMsg(
          "Pendaftaran berhasil! Kami telah mengirim tautan konfirmasi ke email Anda. Silakan klik tautan tersebut sebelum login."
        );
        setPassword("");
        setConfirmPassword("");
      } catch (err) {
        setErrorMsg(mapAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    // Mode: signin
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        setErrorMsg(mapAuthError(error));
        return;
      }

      const safeNext = getSafeNextPath(nextPath, window.location.origin);
      router.replace(safeNext);
      router.refresh();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-header">
        <h2>
          <i
            className={
              mode === "signin"
                ? "fa-solid fa-right-to-bracket"
                : mode === "signup"
                  ? "fa-solid fa-user-plus"
                  : "fa-solid fa-key"
            }
          ></i>
          {mode === "signin"
            ? "Masuk Portal Pemesanan"
            : mode === "signup"
              ? "Daftar Akun Baru"
              : "Reset Password"}
        </h2>
        <p className="auth-subtitle">
          {mode === "signin"
            ? "Silakan masuk menggunakan email dan password untuk mengakses formulir pemesanan dan daftar pesanan."
            : mode === "signup"
              ? "Buat akun baru dan konfirmasi melalui tautan email sebelum mengakses portal."
              : "Masukkan alamat email akun Anda untuk menerima tautan pengaturan ulang password."}
        </p>
      </div>

      {mode !== "forgot" && (
        <div className="auth-tabs" role="tablist" aria-label="Pilih mode autentikasi">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signin"}
            className={`auth-tab ${mode === "signin" ? "auth-tab-active" : ""}`}
            onClick={() => switchMode("signin")}
          >
            <i className="fa-solid fa-right-to-bracket"></i> Masuk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            className={`auth-tab ${mode === "signup" ? "auth-tab-active" : ""}`}
            onClick={() => switchMode("signup")}
          >
            <i className="fa-solid fa-user-plus"></i> Daftar Akun
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="store-error-card auth-alert" role="alert">
          <i className="fa-solid fa-circle-exclamation"></i>
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="auth-success-card" role="status">
          <i className="fa-solid fa-circle-check"></i>
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        {mode === "signup" && (
          <div className="field-group">
            <label htmlFor="authFullName">Nama Lengkap</label>
            <input
              id="authFullName"
              type="text"
              className="input-field"
              placeholder="Contoh: Budi Santoso"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              maxLength={100}
            />
          </div>
        )}

        <div className="field-group">
          <label htmlFor="authEmail">Alamat Email</label>
          <input
            id="authEmail"
            type="email"
            className="input-field"
            placeholder="nama@perusahaan.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>

        {mode !== "forgot" && (
          <div className="field-group">
            <label htmlFor="authPassword">Password</label>
            <div className="password-input-wrap">
              <input
                id="authPassword"
                type={showPassword ? "text" : "password"}
                className="input-field password-input-field"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
              />
              <button
                type="button"
                className="btn-toggle-password"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
              >
                <i className={`fa-regular ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
              </button>
            </div>
          </div>
        )}

        {mode === "signup" && (
          <div className="field-group">
            <label htmlFor="authConfirmPassword">Konfirmasi Password</label>
            <input
              id="authConfirmPassword"
              type={showPassword ? "text" : "password"}
              className="input-field"
              placeholder="Ulangi password Anda"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>
        )}

        {mode === "signin" && (
          <div className="auth-links-row">
            <button
              type="button"
              className="btn-text-link"
              onClick={() => switchMode("forgot")}
            >
              Lupa password?
            </button>
          </div>
        )}

        <button type="submit" className="btn-submit-order auth-submit-btn" disabled={loading}>
          {loading ? (
            <>
              <i className="fa-solid fa-spinner fa-spin"></i>
              Memproses...
            </>
          ) : mode === "signin" ? (
            <>
              <i className="fa-solid fa-right-to-bracket"></i>
              Masuk ke Portal
            </>
          ) : mode === "signup" ? (
            <>
              <i className="fa-solid fa-user-plus"></i>
              Daftar Sekarang
            </>
          ) : (
            <>
              <i className="fa-solid fa-envelope"></i>
              Kirim Tautan Reset Password
            </>
          )}
        </button>

        {mode === "forgot" && (
          <button
            type="button"
            className="btn-back-signin"
            onClick={() => switchMode("signin")}
          >
            <i className="fa-solid fa-arrow-left"></i> Kembali ke halaman Masuk
          </button>
        )}
      </form>
    </div>
  );
}
