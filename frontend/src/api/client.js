const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export async function fetchPublic(resource, signal) {
  if (import.meta.env.DEMO) {
    const { default: demo } = await import("../data/demo.json");
    if (!demo[resource]) throw new Error("Missing demo resource: " + resource);
    return demo[resource];
  }

  const response = await fetch(API_BASE + "/api/public/" + resource, {
    headers: { Accept: "application/json" }, signal,
  });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}
