import { NextResponse } from "next/server";
import { getDb, formatProductRow } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { validateProductPayload } from "@/lib/validation";

const ALLOWED_COLUMNS = new Set([
  "category_id",
  "product_type",
  "name_lv",
  "name_en",
  "name_ru",
  "short_description_lv",
  "short_description_en",
  "short_description_ru",
  "price_eur",
  "weight_g",
  "diameter_cm",
  "servings",
  "ingredients_lv",
  "ingredients_en",
  "allergens_lv",
  "allergens_en",
  "availability_status",
  "is_available",
  "is_active",
  "is_public",
  "is_featured",
  "display_order",
  "image_slug",
  "image_url_custom",
  "is_prototype_asset",
  "visual_scale",
  "visual_rotate",
  "visual_offset_x",
  "visual_offset_y",
  "shadow_intensity",
  "shadow_offset_x",
  "shadow_offset_y",
  "shadow_blur",
  "vessel_type",
  "liquid_preset",
  "is_hot",
  "source_note",
]);

export async function GET(request, { params }) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT p.*, c.name_lv as category_name_lv, c.name_en as category_name_en, c.name_ru as category_name_ru
       FROM products p LEFT JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
    )
    .get(id);

  if (!row) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  return NextResponse.json({ product: formatProductRow(row) }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request, { params }) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  const rl = checkRateLimit(request, { namespace: "admin-write", maxRequests: 80, windowMs: 60 * 1000 });
  if (!rl.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  const { id } = await params;
  const db = getDb();
  const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  if (!existing) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const { errors, data } = validateProductPayload(body, { isPatch: true });
  if (errors.length > 0) {
    return NextResponse.json({ error: errors.join(" "), details: errors }, { status: 400 });
  }

  if (data.category_id) {
    const cat = db.prepare("SELECT id FROM categories WHERE id = ?").get(data.category_id);
    if (!cat) return NextResponse.json({ error: "Category not found" }, { status: 400 });
  }

  const assignments = [];
  const values = [];
  for (const [col, val] of Object.entries(data)) {
    if (ALLOWED_COLUMNS.has(col)) {
      assignments.push(`${col} = ?`);
      values.push(val);
    }
  }
  if (assignments.length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }
  assignments.push("updated_at = datetime('now')");
  values.push(id);

  db.prepare(`UPDATE products SET ${assignments.join(", ")} WHERE id = ?`).run(...values);
  const updated = db
    .prepare(
      `SELECT p.*, c.name_lv as category_name_lv, c.name_en as category_name_en, c.name_ru as category_name_ru
       FROM products p LEFT JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
    )
    .get(id);

  return NextResponse.json({ product: formatProductRow(updated) });
}

export async function DELETE(request, { params }) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  const rl = checkRateLimit(request, { namespace: "admin-write", maxRequests: 80, windowMs: 60 * 1000 });
  if (!rl.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  const { id } = await params;
  const db = getDb();
  const res = db.prepare("DELETE FROM products WHERE id = ?").run(id);
  if (res.changes === 0) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true, id });
}
