import { publicSettings } from "@/lib/publicSettings";
import { getDb, formatBranchRow, getSettingsMap } from "@/lib/db";
import { jsonWithCors, handleCorsPreflight } from "@/lib/cors";

export function OPTIONS(request) {
  return handleCorsPreflight(request);
}

export async function GET(request) {
  try {
    const db = getDb();
    const settings = publicSettings(getSettingsMap(db));
    const branchRows = db
      .prepare("SELECT * FROM branches WHERE is_active = 1 ORDER BY is_primary DESC, display_order ASC")
      .all();

    return jsonWithCors(
      request,
      {
        settings,
        branches: branchRows.map(formatBranchRow),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/public/settings error:", err);
    return jsonWithCors(request, { error: "Unable to load settings" }, { status: 500 });
  }
}
