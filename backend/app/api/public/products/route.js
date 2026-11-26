import { getDb, formatProductRow } from "@/lib/db";
import { jsonWithCors, handleCorsPreflight } from "@/lib/cors";

export function OPTIONS(request) {
  return handleCorsPreflight(request);
}

export async function GET(request) {
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const category = searchParams.get("category");
    const eligibleOnly = searchParams.get("eligible") === "true";
    const search = (searchParams.get("search") || "").trim().toLowerCase();

    let sql = `
      SELECT p.*, c.name_lv as category_name_lv, c.name_en as category_name_en, c.name_ru as category_name_ru
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.is_active = 1 AND p.is_public = 1 AND c.is_active = 1
    `;
    const params = [];

    if (type === "dessert" || type === "beverage") {
      sql += " AND p.product_type = ?";
      params.push(type);
    }
    if (category && category !== "all") {
      sql += " AND p.category_id = ?";
      params.push(category);
    }
    if (eligibleOnly) {
      sql += " AND p.is_available = 1 AND p.product_type = 'dessert' AND (p.image_slug IS NOT NULL OR p.image_url_custom IS NOT NULL)";
    }
    if (search) {
      sql += " AND (LOWER(p.name_lv) LIKE ? OR LOWER(p.name_en) LIKE ? OR LOWER(COALESCE(p.short_description_lv,'')) LIKE ? OR LOWER(COALESCE(p.short_description_en,'')) LIKE ?)";
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }

    sql += " ORDER BY p.is_featured DESC, p.display_order ASC, p.id ASC";
    const rows = db.prepare(sql).all(...params);
    return jsonWithCors(
      request,
      { products: rows.map(formatProductRow) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/public/products error:", err);
    return jsonWithCors(request, { error: "Unable to load products" }, { status: 500 });
  }
}
