// Run locally when the public catalogue changes. Vercel only needs the exported JSON.
import { DatabaseSync } from "node:sqlite";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { formatProductRow, formatBranchRow, formatCategoryRow, getSettingsMap } from "../backend/lib/db.js";
import { publicSettings } from "../backend/lib/publicSettings.js";

const db = new DatabaseSync(process.env.DATABASE_PATH || fileURLToPath(new URL("./kukotava.sqlite", import.meta.url)), {
  readOnly: true,
});
const select = (row, fields) => Object.fromEntries(fields.filter(key => row[key] != null).map(key => [key, row[key]]));
const translated = field => ["Lv", "En", "Ru"].map(lang => field + lang);
const productFields = [
  "id", "categoryId", "productType", "priceEur", "availabilityStatus", "isActive", "isPublic", "isAvailable",
  "imageSlug", "isPrototypeAsset", "weightG", "diameterCm", "servings", "vesselType", "liquidPreset",
  ...["name", "categoryName", "shortDescription", "ingredients", "allergens"].flatMap(translated),
];

try {
  const items = db.prepare(`
    SELECT p.*, c.name_lv AS category_name_lv, c.name_en AS category_name_en, c.name_ru AS category_name_ru
    FROM products p JOIN categories c ON c.id = p.category_id
    WHERE p.is_active = 1 AND p.is_public = 1 AND c.is_active = 1
    ORDER BY p.is_featured DESC, p.display_order, p.id
  `).all().map(row => {
    const item = formatProductRow(row);
    if (item.imageUrlCustom) throw new Error(item.id + " needs a local demo image before export.");
    return select(item, productFields);
  });
  const products = items.filter(p => p.productType === "dessert");
  const beverages = items.filter(p => p.productType === "beverage" && p.isAvailable);
  const categories = db.prepare("SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order, name_lv")
    .all().map(row => select(formatCategoryRow(row), ["id", ...translated("name")]));
  const branches = db.prepare("SELECT * FROM branches WHERE is_active = 1 ORDER BY is_primary DESC, display_order")
    .all().map(row => select(formatBranchRow(row), [
      "id", "name", "addressLine", "city", "postalCode", "phone", "email",
      ...translated("hours"), "mapsEmbedUrl", "mapsDirectionsUrl",
    ]));
  const settings = publicSettings(getSettingsMap(db));
  if (!products.length || !beverages.length || !branches.length) throw new Error("Incomplete demo data");
  const snapshot = { products: { products }, beverages: { beverages }, categories: { categories }, settings: { settings, branches } };
  writeFileSync(new URL("../frontend/src/data/demo.json", import.meta.url), JSON.stringify(snapshot, null, 2) + "\n");
  console.log("Exported", products.length, "desserts,", beverages.length, "beverages and", branches.length, "branches.");
} finally {
  db.close();
}
