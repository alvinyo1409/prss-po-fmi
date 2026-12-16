import Link from "next/link";
import PortalShell from "@/components/PortalShell";

export default function AuthCodeErrorPage() {
  return (
    <PortalShell cardClassName="auth-card">
      <div className="auth-error-wrap">
        <div className="auth-error-icon">
          <i className="fa-solid fa-link-slash"></i>
        </div>
        <h2>Link Verifikasi Tidak Valid atau Kedaluwarsa</h2>
        <p className="auth-subtitle">
          Tautan konfirmasi email atau reset password tidak dapat diproses. Hal ini bisa terjadi
          karena tautan sudah pernah digunakan atau sudah melewati batas waktu.
        </p>
        <Link href="/login" className="btn-submit-order auth-submit-btn">
          <i className="fa-solid fa-arrow-left"></i>
          Kembali ke Halaman Login
        </Link>
      </div>
    </PortalShell>
  );
}
