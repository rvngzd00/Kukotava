import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, revokeAdminSession, clearSessionCookie } from "@/lib/auth";

export async function POST(request) {
  const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value || null;
  revokeAdminSession(rawToken);
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
