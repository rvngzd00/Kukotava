import { getDb, formatProductRow } from "@/lib/db";
import { jsonWithCors, handleCorsPreflight } from "@/lib/cors";

export function OPTIONS(request) {
  return handleCorsPreflight(request);
}

export async function GET(request) {
  try {
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT p.*, c.name_lv as category_name_lv, c.name_en as category_name_en, c.name_ru as category_name_ru
         FROM products p
         JOIN categories c ON c.id = p.category_id
         WHERE p.product_type = 'beverage'
           AND p.is_active = 1
           AND p.is_public = 1
           AND p.is_available = 1
           AND c.is_active = 1
         ORDER BY p.is_featured DESC, p.display_order ASC, p.id ASC`
      )
      .all();

    return jsonWithCors(
      request,
      { beverages: rows.map(formatProductRow) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/public/beverages error:", err);
    return jsonWithCors(request, { error: "Unable to load beverages" }, { status: 500 });
  }
}
