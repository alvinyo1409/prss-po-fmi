export default function PortalShell({ children, cardClassName = "" }) {
  return (
    <>
      <div className="brand-hero">
        <div className="brand-logos-wrap">
          <div className="brand-logos">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/panenraya-logo.png"
              alt="Logo CV. Panen Raya Sukses Sejahtera"
              className="company-logo"
            />
            <span className="brand-divider" aria-hidden="true"></span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/familymart-logo.png"
              alt="Logo FamilyMart"
              className="familymart-logo"
            />
          </div>
        </div>
        <h1>CV. Panen Raya Sukses Sejahtera</h1>
        <p className="sub-title">Portal Pemesanan Produk — Mitra Toko FamilyMart</p>
      </div>

      <div className={`order-card ${cardClassName}`.trim()}>{children}</div>

      <div className="app-footer">
        <span>CV. Panen Raya Sukses Sejahtera &copy; 2026</span>
        <span>Portal Pemesanan FMI v1.0</span>
      </div>
    </>
  );
}
