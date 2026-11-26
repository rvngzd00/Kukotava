import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getUploadsDir } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { detectImageMagicMime } from "@/lib/validation";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/png", "image/webp", "image/jpeg", "image/avif"]);

export async function GET(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  const builtInSlugs = [
    "kuk-001",
    "kuk-002",
    "kuk-003",
    "kuk-004",
    "kuk-005",
    "kuk-008",
    "kuk-009",
    "kuk-011",
    "kuk-012",
    "kuk-013",
    "kuk-014",
    "kuk-015",
    "kuk-016",
  ];
  const prototypePaths = [
    "/media/prototypes/proto-berry-eclair-900.webp",
    "/media/prototypes/proto-cheesecake-slice-900.webp",
    "/media/prototypes/proto-raspberry-cake-900.webp",
    "/media/prototypes/proto-tiramisu-slice-900.webp",
  ];

  const uploadsDir = getUploadsDir();
  let uploadedUrls = [];
  if (fs.existsSync(uploadsDir)) {
    uploadedUrls = fs
      .readdirSync(uploadsDir)
      .filter((f) => /\.(png|jpg|webp|avif)$/i.test(f))
      .map((f) => `/api/uploads/${f}`);
  }

  return NextResponse.json({ builtInSlugs, prototypePaths, uploadedUrls }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  const rl = checkRateLimit(request, { namespace: "admin-upload", maxRequests: 25, windowMs: 60 * 1000 });
  if (!rl.allowed) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form data" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "Image file field 'file' is required" }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File exceeds 5 MB upload limit" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detected = detectImageMagicMime(buffer);
  if (!detected || !ALLOWED_TYPES.has(detected.mime)) {
    return NextResponse.json(
      { error: "Unsupported or invalid image format. Allowed: PNG, WebP, AVIF, JPEG." },
      { status: 400 }
    );
  }

  const uploadsDir = getUploadsDir();
  fs.mkdirSync(uploadsDir, { recursive: true });
  const name = `kukotava-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${detected.ext}`;
  fs.writeFileSync(path.join(uploadsDir, name), buffer);

  return NextResponse.json({
    url: `/api/uploads/${name}`,
    mime: detected.mime,
    size: buffer.length,
  }, { status: 201 });
}
