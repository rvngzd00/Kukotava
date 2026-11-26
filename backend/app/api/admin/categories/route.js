import { NextResponse } from "next/server";
import { getDb, formatCategoryRow } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { validateCategoryPayload } from "@/lib/validation";

function makeCatId(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function GET(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT c.*, COUNT(p.id) as product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.display_order ASC, c.name_lv ASC`
    )
    .all();

  return NextResponse.json(
    { categories: rows.map(formatCategoryRow) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  const rl = checkRateLimit(request, { namespace: "admin-write", maxRequests: 60, windowMs: 60 * 1000 });
  if (!rl.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const { errors, data } = validateCategoryPayload(body, { isPatch: false });
  if (errors.length > 0) return NextResponse.json({ error: errors.join(" ") }, { status: 400 });

  const id = (body.id && /^[a-z0-9-]{2,60}$/.test(body.id) ? body.id : makeCatId(data.name_en || data.name_lv)) || `cat-${Date.now()}`;
  const db = getDb();
  const exists = db.prepare("SELECT id FROM categories WHERE id = ?").get(id);
  if (exists) return NextResponse.json({ error: "Category slug already exists" }, { status: 409 });

  db.prepare(`
    INSERT INTO categories (id, name_lv, name_en, name_ru, kind, display_order, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, data.name_lv, data.name_en || data.name_lv, data.name_ru ?? null, data.kind ?? "dessert", data.display_order ?? 10, data.is_active ?? 1);

  const created = db.prepare("SELECT *, 0 as product_count FROM categories WHERE id = ?").get(id);
  return NextResponse.json({ category: formatCategoryRow(created) }, { status: 201 });
}
