import { NextResponse } from "next/server";
import { getServerDb } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { db, errorResponse } = getServerDb();
    if (errorResponse) {
      return errorResponse;
    }

    const [tokoRes, itemRes] = await Promise.all([
      db
        .from("master_toko_fmi")
        .select("id, code, store, dc, type, city, address, pic, status")
        .order("store", { ascending: true }),
      db
        .from("master_item_fmi")
        .select("id, article, barcode, article_name, status")
        .order("article_name", { ascending: true }),
    ]);

    if (tokoRes.error) {
      console.error("Error loading stores:", tokoRes.error.message);
      return NextResponse.json(
        { ok: false, error: "Gagal memuat daftar toko. Silakan muat ulang halaman." },
        { status: 500 }
      );
    }

    if (itemRes.error) {
      console.error("Error loading items:", itemRes.error.message);
      return NextResponse.json(
        { ok: false, error: "Gagal memuat daftar produk. Silakan muat ulang halaman." },
        { status: 500 }
      );
    }

    const stores = (tokoRes.data || [])
      .filter((s) => {
        const st = String(s.status || "Aktif").trim().toLowerCase();
        return st !== "nonaktif" && st !== "inactive" && st !== "closed";
      })
      .map((s) => ({
        code: String(s.code || "").trim(),
        store: String(s.store || "").trim(),
        dc: String(s.dc || "").trim(),
        type: String(s.type || "").trim(),
        city: String(s.city || "").trim(),
        address: String(s.address || "").trim(),
        pic: String(s.pic || "").trim(),
      }));

    const items = (itemRes.data || [])
      .filter((it) => {
        const st = String(it.status || "Active").trim().toLowerCase();
        return st === "active" || st === "aktif";
      })
      .map((it) => {
        const rawArticle = String(it.article || "").trim();
        const rawBarcode = String(it.barcode || "").trim();
        // Jika article masih "TBC" atau kosong, gunakan barcode sebagai kode utama agar unik
        const displayKode =
          !rawArticle || rawArticle.toUpperCase() === "TBC" ? rawBarcode : rawArticle;

        return {
          kode: displayKode,
          article: rawArticle,
          barcode: rawBarcode,
          nama: String(it.article_name || "").trim(),
          status: String(it.status || "Active").trim(),
        };
      });

    return NextResponse.json({
      ok: true,
      stores,
      items,
    });
  } catch (err) {
    console.error("Unexpected GET /api/master error:", err);
    return NextResponse.json(
      { ok: false, error: "Terjadi kendala saat memuat data. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
