const STORE_KEY = "__kukotava_rate_limits";

function getStore() {
  if (!globalThis[STORE_KEY]) {
    globalThis[STORE_KEY] = new Map();
  }
  return globalThis[STORE_KEY];
}

export function getClientKey(request, namespace) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "127.0.0.1";
  return `${namespace}:${ip}`;
}

export function checkRateLimit(request, { namespace, maxRequests, windowMs }) {
  const store = getStore();
  const key = getClientKey(request, namespace);
  const now = Date.now();
  const existing = store.get(key) || [];
  const valid = existing.filter((ts) => now - ts < windowMs);

  if (valid.length >= maxRequests) {
    store.set(key, valid);
    return {
      allowed: false,
      retryAfterSec: Math.ceil((windowMs - (now - valid[0])) / 1000),
    };
  }
  valid.push(now);
  store.set(key, valid);
  return { allowed: true, retryAfterSec: 0 };
}
