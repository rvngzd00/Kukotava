import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "./db.js";

export const SESSION_COOKIE_NAME = "kukotava_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const EPHEMERAL_DEV_SECRET_KEY = "__kukotava_ephemeral_dev_secret";

function getSessionSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 24) {
    return process.env.SESSION_SECRET;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET environment variable (min 24 chars) is required in production.");
  }
  if (!globalThis[EPHEMERAL_DEV_SECRET_KEY]) {
    globalThis[EPHEMERAL_DEV_SECRET_KEY] = crypto.randomBytes(32).toString("hex");
  }
  return globalThis[EPHEMERAL_DEV_SECRET_KEY];
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.startsWith("scrypt:")) return false;
  const parts = storedHash.split(":");
  if (parts.length !== 3) return false;
  const [, salt, hashHex] = parts;
  const candidate = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hashHex, "hex");
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function hashToken(rawToken) {
  return crypto.createHmac("sha256", getSessionSecret()).update(rawToken).digest("hex");
}

export function createAdminSession(userId, request) {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  const ip = request?.headers?.get("x-forwarded-for") || "local";
  const ua = (request?.headers?.get("user-agent") || "").slice(0, 220);

  db.prepare("DELETE FROM admin_sessions WHERE expires_at <= ?").run(new Date().toISOString());
  db.prepare(`
    INSERT INTO admin_sessions (token_hash, user_id, expires_at, ip_address, user_agent)
    VALUES (?, ?, ?, ?, ?)
  `).run(tokenHash, userId, expiresAt, ip, ua);

  return { rawToken, expiresAt };
}

export function revokeAdminSession(rawToken) {
  if (!rawToken) return;
  const db = getDb();
  const tokenHash = hashToken(rawToken);
  db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(tokenHash);
}

export function setSessionCookie(response, rawToken, expiresAt) {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: rawToken,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export function clearSessionCookie(response) {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0),
  });
}

export async function getAuthenticatedAdmin(request = null) {
  let rawToken = null;
  if (request?.cookies) {
    rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value || null;
  } else {
    const store = await cookies();
    rawToken = store.get(SESSION_COOKIE_NAME)?.value || null;
  }
  if (!rawToken) return null;

  const db = getDb();
  const tokenHash = hashToken(rawToken);
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.role, s.expires_at
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash);

  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(tokenHash);
    return null;
  }
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
  };
}

export async function requireAdmin(request) {
  const admin = await getAuthenticatedAdmin(request);
  if (!admin) {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentication required", code: "UNAUTHORIZED" },
        { status: 401 }
      ),
      admin: null,
    };
  }
  if (admin.role !== "owner" && admin.role !== "editor") {
    return {
      errorResponse: NextResponse.json(
        { error: "Forbidden", code: "FORBIDDEN" },
        { status: 403 }
      ),
      admin: null,
    };
  }
  return { admin, errorResponse: null };
}
