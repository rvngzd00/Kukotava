import { getDb, formatCategoryRow } from "@/lib/db";
import { jsonWithCors, handleCorsPreflight } from "@/lib/cors";

export function OPTIONS(request) {
  return handleCorsPreflight(request);
}

export async function GET(request) {
  try {
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT c.*, COUNT(CASE WHEN p.is_active = 1 AND p.is_public = 1 THEN 1 END) as product_count
         FROM categories c
         LEFT JOIN products p ON p.category_id = c.id
         WHERE c.is_active = 1
         GROUP BY c.id
         ORDER BY c.display_order ASC, c.name_lv ASC`
      )
      .all();

    return jsonWithCors(
      request,
      { categories: rows.map(formatCategoryRow) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/public/categories error:", err);
    return jsonWithCors(request, { error: "Unable to load categories" }, { status: 500 });
  }
}
