const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

async function requestJson(endpoint) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

export function fetchPublicProducts() {
  return requestJson("/api/public/products");
}

export function fetchPublicBeverages() {
  return requestJson("/api/public/beverages");
}

export function fetchPublicCategories() {
  return requestJson("/api/public/categories");
}

export function fetchPublicSettings() {
  return requestJson("/api/public/settings");
}
