import { NextResponse } from "next/server";

const DEFAULT_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://localhost:3001",
  "http://127.0.0.1:3001",
];

export function getAllowedOrigins() {
  const raw = process.env.ALLOWED_ORIGINS;
  if (!raw) return DEFAULT_ORIGINS;
  return raw
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
}

export function getCorsHeaders(request) {
  const origin = request?.headers?.get("origin");
  const allowed = getAllowedOrigins();
  const matched = origin && allowed.includes(origin) ? origin : allowed[0];

  return {
    "Access-Control-Allow-Origin": matched,
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Requested-With",
    "Access-Control-Allow-Credentials": "true",
    Vary: "Origin",
  };
}

export function jsonWithCors(request, data, init = {}) {
  const headers = {
    ...getCorsHeaders(request),
    ...(init.headers || {}),
  };
  return NextResponse.json(data, { ...init, headers });
}

export function handleCorsPreflight(request) {
  return new NextResponse(null, { status: 204, headers: getCorsHeaders(request) });
}
