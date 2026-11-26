import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, formatProductRow } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { validateProductPayload } from "@/lib/validation";

function makeSlug(text, id) {
  const base = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${id.toLowerCase()}-${base || "item"}`;
}

export async function GET(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT p.*, c.name_lv as category_name_lv, c.name_en as category_name_en, c.name_ru as category_name_ru
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ORDER BY p.product_type DESC, p.display_order ASC, p.id ASC`
    )
    .all();

  return NextResponse.json(
    { products: rows.map(formatProductRow) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  const rl = checkRateLimit(request, { namespace: "admin-write", maxRequests: 80, windowMs: 60 * 1000 });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const { errors, data } = validateProductPayload(body, { isPatch: false });
  if (errors.length > 0) {
    return NextResponse.json({ error: errors.join(" "), details: errors }, { status: 400 });
  }

  const db = getDb();
  const catExists = db.prepare("SELECT id FROM categories WHERE id = ?").get(data.category_id);
  if (!catExists) {
    return NextResponse.json({ error: "Category not found" }, { status: 400 });
  }

  const id = body.id && /^KUK-[A-Z0-9-]{2,20}$/.test(String(body.id))
    ? String(body.id)
    : `KUK-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const slug = makeSlug(data.name_en || data.name_lv, id);

  try {
    db.prepare(`
      INSERT INTO products (
        id, category_id, product_type, slug, name_lv, name_en, name_ru,
        short_description_lv, short_description_en, short_description_ru,
        price_eur, weight_g, diameter_cm, servings,
        ingredients_lv, ingredients_en, allergens_lv, allergens_en,
        availability_status, is_available, is_active, is_public, is_featured, display_order,
        image_slug, image_url_custom, is_prototype_asset,
        visual_scale, visual_rotate, visual_offset_x, visual_offset_y,
        shadow_intensity, shadow_offset_x, shadow_offset_y, shadow_blur,
        vessel_type, liquid_preset, is_hot, source_note
      ) VALUES (
        @id, @category_id, @product_type, @slug, @name_lv, @name_en, @name_ru,
        @short_description_lv, @short_description_en, @short_description_ru,
        @price_eur, @weight_g, @diameter_cm, @servings,
        @ingredients_lv, @ingredients_en, @allergens_lv, @allergens_en,
        @availability_status, @is_available, @is_active, @is_public, @is_featured, @display_order,
        @image_slug, @image_url_custom, @is_prototype_asset,
        @visual_scale, @visual_rotate, @visual_offset_x, @visual_offset_y,
        @shadow_intensity, @shadow_offset_x, @shadow_offset_y, @shadow_blur,
        @vessel_type, @liquid_preset, @is_hot, @source_note
      )
    `).run({
      id,
      category_id: data.category_id,
      product_type: data.product_type ?? "dessert",
      slug,
      name_lv: data.name_lv,
      name_en: data.name_en || data.name_lv,
      name_ru: data.name_ru ?? null,
      short_description_lv: data.short_description_lv ?? null,
      short_description_en: data.short_description_en ?? null,
      short_description_ru: data.short_description_ru ?? null,
      price_eur: data.price_eur ?? null,
      weight_g: data.weight_g ?? null,
      diameter_cm: data.diameter_cm ?? null,
      servings: data.servings ?? null,
      ingredients_lv: data.ingredients_lv ?? null,
      ingredients_en: data.ingredients_en ?? null,
      allergens_lv: data.allergens_lv ?? null,
      allergens_en: data.allergens_en ?? null,
      availability_status: data.availability_status ?? "listed",
      is_available: data.is_available ?? 1,
      is_active: data.is_active ?? 1,
      is_public: data.is_public ?? 1,
      is_featured: data.is_featured ?? 0,
      display_order: data.display_order ?? 99,
      image_slug: data.image_slug ?? null,
      image_url_custom: data.image_url_custom ?? null,
      is_prototype_asset: data.is_prototype_asset ?? 0,
      visual_scale: data.visual_scale ?? 0.6,
      visual_rotate: data.visual_rotate ?? 0,
      visual_offset_x: data.visual_offset_x ?? 0,
      visual_offset_y: data.visual_offset_y ?? 4,
      shadow_intensity: data.shadow_intensity ?? 0.35,
      shadow_offset_x: data.shadow_offset_x ?? 8,
      shadow_offset_y: data.shadow_offset_y ?? 16,
      shadow_blur: data.shadow_blur ?? 22,
      vessel_type: data.vessel_type ?? (data.product_type === "beverage" ? "cup" : "plate"),
      liquid_preset: data.liquid_preset ?? null,
      is_hot: data.is_hot ?? 0,
      source_note: data.source_note ?? "Created via Admin CMS",
    });

    const created = db
      .prepare(
        `SELECT p.*, c.name_lv as category_name_lv, c.name_en as category_name_en, c.name_ru as category_name_ru
         FROM products p LEFT JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
      )
      .get(id);

    return NextResponse.json({ product: formatProductRow(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/products error:", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
