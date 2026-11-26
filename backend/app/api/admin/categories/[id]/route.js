import { NextResponse } from "next/server";
import { getDb, formatCategoryRow } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { validateCategoryPayload } from "@/lib/validation";

export async function PATCH(request, { params }) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  const rl = checkRateLimit(request, { namespace: "admin-write", maxRequests: 60, windowMs: 60 * 1000 });
  if (!rl.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  const { id } = await params;
  const db = getDb();
  const existing = db.prepare("SELECT id FROM categories WHERE id = ?").get(id);
  if (!existing) return NextResponse.json({ error: "Category not found" }, { status: 404 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const { errors, data } = validateCategoryPayload(body, { isPatch: true });
  if (errors.length > 0) return NextResponse.json({ error: errors.join(" ") }, { status: 400 });

  const ALLOWED = new Set(["name_lv", "name_en", "name_ru", "kind", "display_order", "is_active"]);
  const sets = [];
  const vals = [];
  for (const [k, v] of Object.entries(data)) {
    if (ALLOWED.has(k)) {
      sets.push(`${k} = ?`);
      vals.push(v);
    }
  }
  if (sets.length === 0) return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  vals.push(id);

  db.prepare(`UPDATE categories SET ${sets.join(", ")} WHERE id = ?`).run(...vals);
  const updated = db
    .prepare(
      `SELECT c.*, COUNT(p.id) as product_count
       FROM categories c LEFT JOIN products p ON p.category_id = c.id
       WHERE c.id = ? GROUP BY c.id`
    )
    .get(id);

  return NextResponse.json({ category: formatCategoryRow(updated) });
}

export async function DELETE(request, { params }) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const db = getDb();
  const count = db.prepare("SELECT COUNT(*) as c FROM products WHERE category_id = ?").get(id);
  if (count.c > 0) {
    return NextResponse.json(
      { error: "Cannot delete category that still has products. Reassign or remove them first." },
      { status: 409 }
    );
  }
  const res = db.prepare("DELETE FROM categories WHERE id = ?").run(id);
  if (res.changes === 0) return NextResponse.json({ error: "Category not found" }, { status: 404 });
  return NextResponse.json({ deleted: true, id });
}
