import sizes from "./cutouts.json";

// Widths are fractions of the entire plate PNG (visible rim is 88%).
// Register to the food's optical centre in the normalized transparent crop.
const placement = {
  "kuk-001": [55, -7, 0, 1],
  "kuk-002": [55, 0, 0, 1],
  "kuk-003": [55, 0, 0, 1],
  "kuk-004": [55, 0, 0, 1],
  "kuk-005": [54, 0, 0, 1],
  "kuk-008": [45, 0, 0, 1],
  "kuk-009": [45, 0, 0, 1],
  "kuk-011": [66, -22, 0, 1],
  "kuk-012": [66, -19, 0, 1],
  "kuk-013": [19, 68, 0, 1],
  "kuk-014": [46, -6, 0, 0],
  "kuk-015": [56, -16, 3, 0],
  "kuk-016": [53, -8, 0, 1],
};

export function mediaFor(product) {
  if (!product || product.isPrototypeAsset) return null;
  const { imageSlug: slug, imageUrlCustom, media, visualConfig = {} } = product;
  const custom = imageUrlCustom || (media?.isCustomUpload && media.fallback);
  if (custom || (!sizes[slug] && media?.fallback)) {
    const path = custom || media.fallback;
    const url = path.startsWith("/api/") ? (import.meta.env.VITE_API_BASE_URL || "") + path : path;
    return {
      sources: [{src: url}], thumbnail: url,
      pose: [Math.min(64, Math.max(25, (visualConfig?.scale ?? .52) * 100)),
        visualConfig?.rotate ?? 0, visualConfig?.offsetX ?? 0, visualConfig?.offsetY ?? 0],
    };
  }
  if (!sizes[slug]) return null;

  const base = "/media/products/" + slug;
  const sources = ["avif", "webp"].map(format => ({
    src: base + "-900." + format,
    srcSet: Object.entries(sizes[slug]).map(([key, width]) =>
      base + "-" + key + "." + format + " " + width + "w").join(", "),
    sizes: "(max-width: 700px) 57vw, (max-width: 1400px) 32vw, 500px",
  }));
  sources.push({src: base + "-900.png"});
  return { sources, thumbnail: "/media/table/" + slug + ".webp", pose: placement[slug] || [50, 0, 0, 0] };
}

export function eligible(product) {
  return product.productType === "dessert" && product.isAvailable === true &&
    product.isActive === true && product.isPublic === true &&
    !["sold_out", "unconfirmed"].includes(product.availabilityStatus) && !!mediaFor(product);
}

export function formatPrice(product, t, lang) {
  if (product.priceEur == null) return t.drinks.cafePricing;
  return new Intl.NumberFormat(lang === "en" ? "en-IE" : lang, {
    style: "currency", currency: "EUR", minimumFractionDigits: 2,
  }).format(product.priceEur);
}
