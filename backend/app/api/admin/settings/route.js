import { NextResponse } from "next/server";
import { getDb, formatBranchRow, getSettingsMap } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";

const ALLOWED_SETTING_KEYS = new Set([
  "brand_name",
  "established_year",
  "legal_entity",
  "tagline_lv",
  "tagline_en",
  "tagline_ru",
  "hero_eyebrow_lv",
  "hero_eyebrow_en",
  "hero_eyebrow_ru",
  "story_title_lv",
  "story_title_en",
  "story_title_ru",
  "story_body_lv",
  "story_body_en",
  "story_body_ru",
  "story_secondary_lv",
  "story_secondary_en",
  "story_secondary_ru",
  "contact_phone",
  "contact_email",
  "website_url",
  "facebook_url",
  "instagram_url",
  "wolt_url",
  "privacy_notice_lv",
  "privacy_notice_en",
  "privacy_notice_ru",
]);

export async function GET(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  const db = getDb();
  const settings = getSettingsMap(db);
  const branches = db
    .prepare("SELECT * FROM branches ORDER BY is_primary DESC, display_order ASC")
    .all()
    .map(formatBranchRow);

  return NextResponse.json({ settings, branches }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request) {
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

  const db = getDb();
  if (body.settings && typeof body.settings === "object") {
    const upsert = db.prepare(`
      INSERT INTO site_settings (key, value, updated_at)
      VALUES (?, ?, datetime('now'))
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
    `);
    for (const [k, v] of Object.entries(body.settings)) {
      if (ALLOWED_SETTING_KEYS.has(k)) {
        upsert.run(k, String(v ?? "").trim().slice(0, 2000));
      }
    }
  }

  if (Array.isArray(body.branches)) {
    const updateBranch = db.prepare(`
      UPDATE branches SET
        name = ?,
        address_line = ?,
        postal_code = ?,
        phone = ?,
        email = ?,
        hours_lv = ?,
        hours_en = ?,
        hours_ru = ?,
        is_active = ?,
        is_primary = ?
      WHERE id = ?
    `);
    for (const b of body.branches) {
      if (!b || !b.id) continue;
      updateBranch.run(
        String(b.name || "").trim().slice(0, 180),
        String(b.addressLine || "").trim().slice(0, 220),
        b.postalCode ? String(b.postalCode).trim().slice(0, 40) : null,
        b.phone ? String(b.phone).trim().slice(0, 60) : null,
        b.email ? String(b.email).trim().slice(0, 120) : null,
        String(b.hoursLv || "").trim().slice(0, 160),
        String(b.hoursEn || "").trim().slice(0, 160),
        b.hoursRu ? String(b.hoursRu).trim().slice(0, 160) : null,
        b.isActive ? 1 : 0,
        b.isPrimary ? 1 : 0,
        String(b.id)
      );
    }
  }

  const settings = getSettingsMap(db);
  const branches = db
    .prepare("SELECT * FROM branches ORDER BY is_primary DESC, display_order ASC")
    .all()
    .map(formatBranchRow);
  return NextResponse.json({ settings, branches });
}
