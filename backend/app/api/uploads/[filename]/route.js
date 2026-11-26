import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getUploadsDir } from "@/lib/db";

const MIME_BY_EXT = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
};

export async function GET(_request, { params }) {
  const { filename } = await params;
  if (!filename || !/^[a-zA-Z0-9_-]+\.(png|jpg|webp|avif)$/.test(filename)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const dir = getUploadsDir();
  const resolved = path.resolve(dir, filename);
  if (!resolved.startsWith(dir + path.sep) || !fs.existsSync(resolved)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const ext = filename.split(".").pop();
  const data = fs.readFileSync(resolved);
  return new NextResponse(data, {
    status: 200,
    headers: {
      "Content-Type": MIME_BY_EXT[ext] || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
