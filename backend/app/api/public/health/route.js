import { getDb } from "@/lib/db";
import { jsonWithCors, handleCorsPreflight } from "@/lib/cors";

export function OPTIONS(request) {
  return handleCorsPreflight(request);
}

export async function GET(request) {
  try {
    const db = getDb();
    const row = db.prepare("SELECT COUNT(*) as count FROM products").get();
    return jsonWithCors(
      request,
      { ok: true, database: "sqlite", productCount: row.count },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return jsonWithCors(request, { ok: false, error: "Service unavailable" }, { status: 503 });
  }
}
