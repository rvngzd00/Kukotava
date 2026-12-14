import path from "node:path";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";

const GLOBAL_KEY = "__kukotava_sqlite_db";
const ANGLE_VIEW_PRODUCT_SLUGS = new Set(["kuk-001", "kuk-011", "kuk-012", "kuk-013", "kuk-014", "kuk-015"]);

export function getDatabasePath() {
  if (process.env.DATABASE_PATH) {
    return path.resolve(process.env.DATABASE_PATH);
  }
  return path.resolve(process.cwd(), "..", "data", "kukotava.sqlite");
}

export function getUploadsDir() {
  if (process.env.UPLOADS_DIR) {
    return path.resolve(process.env.UPLOADS_DIR);
  }
  return path.resolve(process.cwd(), "..", "data", "uploads");
}

export function getDb() {
  if (!globalThis[GLOBAL_KEY]) {
    const dbPath = getDatabasePath();
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const db = new DatabaseSync(dbPath);
    db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
    globalThis[GLOBAL_KEY] = db;
  }
  return globalThis[GLOBAL_KEY];
}

export function resolveProductMedia(row) {
  if (row.image_url_custom) {
    const custom = String(row.image_url_custom);
    return {
      hasImage: true,
      isCustomUpload: true,
      fallback: custom,
      srcSetAvif: null,
      srcSetWebp: null,
      sideViewFallback: null,
      sideViewSrcSetAvif: null,
      sideViewSrcSetWebp: null,
      widths: null,
    };
  }
  if (!row.image_slug) {
    return {
      hasImage: false,
      isCustomUpload: false,
      fallback: null,
      srcSetAvif: null,
      srcSetWebp: null,
      sideViewFallback: null,
      sideViewSrcSetAvif: null,
      sideViewSrcSetWebp: null,
      widths: null,
    };
  }
  const base = `/media/products/${row.image_slug}`;
  const sideViewBase = ANGLE_VIEW_PRODUCT_SLUGS.has(row.image_slug) ? `${base}-angle` : null;
  return {
    hasImage: true,
    isCustomUpload: false,
    fallback: `${base}-900.png`,
    srcSetAvif: `${base}-480.avif 480w, ${base}-900.avif 900w, ${base}-master.avif 1400w`,
    srcSetWebp: `${base}-480.webp 480w, ${base}-900.webp 900w, ${base}-master.webp 1400w`,
    sideViewFallback: sideViewBase ? `${sideViewBase}-900.webp` : null,
    sideViewSrcSetAvif: sideViewBase ? `${sideViewBase}-480.avif 480w, ${sideViewBase}-900.avif 900w, ${sideViewBase}-master.avif 1254w` : null,
    sideViewSrcSetWebp: sideViewBase ? `${sideViewBase}-480.webp 480w, ${sideViewBase}-900.webp 900w, ${sideViewBase}-master.webp 1254w` : null,
    masterPng: `${base}-master.png`,
  };
}

export function formatProductRow(row) {
  return {
    id: row.id,
    categoryId: row.category_id,
    categoryNameLv: row.category_name_lv || null,
    categoryNameEn: row.category_name_en || null,
    categoryNameRu: row.category_name_ru || null,
    productType: row.product_type,
    slug: row.slug,
    nameLv: row.name_lv,
    nameEn: row.name_en,
    nameRu: row.name_ru || null,
    shortDescriptionLv: row.short_description_lv || null,
    shortDescriptionEn: row.short_description_en || null,
    shortDescriptionRu: row.short_description_ru || null,
    priceEur: row.price_eur === null || row.price_eur === undefined ? null : Number(row.price_eur),
    currency: row.currency || "EUR",
    weightG: row.weight_g ?? null,
    diameterCm: row.diameter_cm ?? null,
    servings: row.servings ?? null,
    ingredientsLv: row.ingredients_lv || null,
    ingredientsEn: row.ingredients_en || null,
    allergensLv: row.allergens_lv || null,
    allergensEn: row.allergens_en || null,
    availabilityStatus: row.availability_status,
    isAvailable: Boolean(row.is_available),
    isActive: Boolean(row.is_active),
    isPublic: Boolean(row.is_public),
    isFeatured: Boolean(row.is_featured),
    displayOrder: Number(row.display_order || 0),
    imageSlug: row.image_slug || null,
    imageUrlCustom: row.image_url_custom || null,
    isPrototypeAsset: Boolean(row.is_prototype_asset),
    media: resolveProductMedia(row),
    visualConfig: {
      scale: Number(row.visual_scale ?? 0.6),
      rotate: Number(row.visual_rotate ?? 0),
      offsetX: Number(row.visual_offset_x ?? 0),
      offsetY: Number(row.visual_offset_y ?? 4),
      shadowIntensity: Number(row.shadow_intensity ?? 0.35),
      shadowOffsetX: Number(row.shadow_offset_x ?? 8),
      shadowOffsetY: Number(row.shadow_offset_y ?? 16),
      shadowBlur: Number(row.shadow_blur ?? 22),
    },
    vesselType: row.vessel_type || "plate",
    liquidPreset: row.liquid_preset || null,
    isHot: Boolean(row.is_hot),
    sourceNote: row.source_note || null,
    csvSourceUrl: row.csv_source_url || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function formatCategoryRow(row) {
  return {
    id: row.id,
    nameLv: row.name_lv,
    nameEn: row.name_en,
    nameRu: row.name_ru || null,
    kind: row.kind,
    displayOrder: Number(row.display_order || 0),
    isActive: Boolean(row.is_active),
    productCount: row.product_count !== undefined ? Number(row.product_count) : undefined,
  };
}

export function formatBranchRow(row) {
  return {
    id: row.id,
    name: row.name,
    addressLine: row.address_line,
    postalCode: row.postal_code || null,
    city: row.city,
    country: row.country,
    phone: row.phone || null,
    email: row.email || null,
    hoursLv: row.hours_lv,
    hoursEn: row.hours_en,
    hoursRu: row.hours_ru || null,
    latitude: row.latitude ?? null,
    longitude: row.longitude ?? null,
    mapsEmbedUrl: row.maps_embed_url,
    mapsDirectionsUrl: row.maps_directions_url,
    isActive: Boolean(row.is_active),
    isPrimary: Boolean(row.is_primary),
    displayOrder: Number(row.display_order || 0),
    note: row.note || null,
  };
}

export function getSettingsMap(db) {
  const rows = db.prepare("SELECT key, value FROM site_settings").all();
  const out = {};
  for (const row of rows) {
    out[row.key] = row.value;
  }
  return out;
}
