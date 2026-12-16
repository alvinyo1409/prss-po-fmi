"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function UpdatePasswordForm({ email = "" }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setErrorMsg("");

    if (password.length < 6) {
      setErrorMsg("Password baru minimal 6 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Konfirmasi password baru tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMsg(error.message || "Gagal memperbarui password.");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch (err) {
      setErrorMsg(err?.message || "Terjadi kendala saat menyimpan password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-header">
        <h2>
          <i className="fa-solid fa-lock"></i>
          Atur Password Baru
        </h2>
        <p className="auth-subtitle">
          {email
            ? `Masukkan password baru untuk akun ${email}.`
            : "Masukkan password baru untuk akun Anda."}
        </p>
      </div>

      {errorMsg && (
        <div className="store-error-card auth-alert" role="alert">
          <i className="fa-solid fa-circle-exclamation"></i>
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        <div className="field-group">
          <label htmlFor="newPassword">Password Baru</label>
          <input
            id="newPassword"
            type="password"
            className="input-field"
            placeholder="Minimal 6 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>

        <div className="field-group">
          <label htmlFor="confirmNewPassword">Konfirmasi Password Baru</label>
          <input
            id="confirmNewPassword"
            type="password"
            className="input-field"
            placeholder="Ulangi password baru"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>

        <button type="submit" className="btn-submit-order auth-submit-btn" disabled={loading}>
          {loading ? (
            <>
              <i className="fa-solid fa-spinner fa-spin"></i>
              Menyimpan...
            </>
          ) : (
            <>
              <i className="fa-solid fa-check"></i>
              Simpan Password Baru
            </>
          )}
        </button>
      </form>
    </div>
  );
}
