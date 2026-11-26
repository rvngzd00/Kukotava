import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";

const DATA_DIR = path.dirname(new URL(import.meta.url).pathname);
const DB_PATH = process.env.DATABASE_PATH || path.join(DATA_DIR, "kukotava.sqlite");
const CSV_PATH = path.join(DATA_DIR, "kukotava_products_2026-11-26.csv");

function parseCsvWithBom(filePath) {
  const raw = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    const next = raw[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = "";
      i += 1;
    } else if (ch === "\n") {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }

  const [headers, ...body] = rows.filter((r) => r.some((cell) => cell !== ""));
  return body.map((cells) => {
    const record = {};
    headers.forEach((h, idx) => {
      record[h] = cells[idx] ?? "";
    });
    return record;
  });
}

function slugify(str) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const CATEGORY_META = {
  "Eklēri un kūciņas": {
    id: "ekleri-un-kucinas",
    name_lv: "Eklēri un kūciņas",
    name_en: "Éclairs & Pastries",
    name_ru: "Эклеры и пирожные",
    kind: "dessert",
    display_order: 1,
  },
  "Kūkotavas šokolādes kūkas": {
    id: "sokolades-kukas",
    name_lv: "Kūkotavas šokolādes kūkas",
    name_en: "Kūkotava Chocolate Cakes",
    name_ru: "Шоколадные торты Kūkotava",
    kind: "dessert",
    display_order: 2,
  },
  "Berlīneri": {
    id: "berlineri",
    name_lv: "Berlīneri",
    name_en: "Berliners",
    name_ru: "Берлинеры",
    kind: "dessert",
    display_order: 3,
  },
  "Ziemassvētku deserti": {
    id: "ziemassvetku-deserti",
    name_lv: "Ziemassvētku deserti",
    name_en: "Festive Desserts",
    name_ru: "Праздничные десерты",
    kind: "dessert",
    display_order: 4,
  },
  "Plātsmaizes": {
    id: "platsmaizes",
    name_lv: "Plātsmaizes",
    name_en: "Tray Bakes",
    name_ru: "Пироги на противне",
    kind: "dessert",
    display_order: 5,
  },
  "Kruasāni; Canele; Madeleine": {
    id: "kruasani-canele-madeleine",
    name_lv: "Kruasāni un franču smalkmaizītes",
    name_en: "Croissants, Canelé & Madeleine",
    name_ru: "Круассаны и французская выпечка",
    kind: "dessert",
    display_order: 6,
  },
  "Cepumi": {
    id: "cepumi",
    name_lv: "Cepumi",
    name_en: "Cookies",
    name_ru: "Печенье",
    kind: "dessert",
    display_order: 7,
  },
  "Dzērieni": {
    id: "dzerieni",
    name_lv: "Dzērieni",
    name_en: "Beverages",
    name_ru: "Напитки",
    kind: "beverage",
    display_order: 8,
  },
  "Kafija un karstie dzērieni": {
    id: "kafija-un-karstie",
    name_lv: "Kafija un karstie dzērieni",
    name_en: "Coffee & Hot Drinks",
    name_ru: "Кофе и горячие напитки",
    kind: "beverage",
    display_order: 9,
  },
};

// Verified visual cutout & calibrated plate geometry defaults per CSV SKU
const SKU_VISUAL_DEFAULTS = {
  "KUK-001": {
    image_slug: "kuk-001",
    visual_scale: 0.56,
    visual_rotate: 0,
    visual_offset_x: 0,
    visual_offset_y: 4,
    shadow_intensity: 0.36,
    shadow_offset_x: 10,
    shadow_offset_y: 18,
    shadow_blur: 24,
    is_featured: 1,
    desc_lv: "Tradicionāls itāļu svētku panforte ar riekstiem, sukādēm un pūdercukura kārtiņu (sastāvs precizējams).",
    desc_en: "Traditional Italian holiday panforte with nuts, candied fruit, and powdered sugar (full recipe unverified online).",
    desc_ru: "Традиционный итальянский праздничный панфорте с орехами и цукатами.",
  },
  "KUK-002": {
    image_slug: "kuk-002",
    visual_scale: 0.58,
    visual_rotate: 0,
    visual_offset_x: 0,
    visual_offset_y: 4,
    shadow_intensity: 0.38,
    shadow_offset_x: 10,
    shadow_offset_y: 18,
    shadow_blur: 24,
    desc_lv: "Saldēta mandeļu-šokolādes kūka (500 g). Pirms baudīšanas atkausēt 30 minūtes istabas temperatūrā.",
    desc_en: "Frozen almond chocolate cake (500 g). Thaw at room temperature for 30 minutes before serving.",
    desc_ru: "Замороженный миндально-шоколадный торт (500 г). Размораживать 30 минут при комнатной температуре.",
  },
  "KUK-003": {
    image_slug: "kuk-003",
    visual_scale: 0.58,
    visual_rotate: 0,
    visual_offset_x: 0,
    visual_offset_y: 4,
    shadow_intensity: 0.38,
    shadow_offset_x: 10,
    shadow_offset_y: 18,
    shadow_blur: 24,
    desc_lv: "Piena šokolādes un brūkleņu saldētā kūka (500 g). Atkausēt 30 minūtes istabas temperatūrā.",
    desc_en: "Frozen milk chocolate and lingonberry cake (500 g). Thaw at room temperature for 30 minutes.",
    desc_ru: "Торт из молочного шоколада с брусникой (500 г).",
  },
  "KUK-004": {
    image_slug: "kuk-004",
    visual_scale: 0.58,
    visual_rotate: 0,
    visual_offset_x: 0,
    visual_offset_y: 4,
    shadow_intensity: 0.38,
    shadow_offset_x: 10,
    shadow_offset_y: 18,
    shadow_blur: 24,
    desc_lv: "Tumšās šokolādes un meža ogu kūka (500 g). Atkausēt 30 minūtes istabas temperatūrā.",
    desc_en: "Frozen dark chocolate and forest berry cake (500 g). Thaw at room temperature for 30 minutes.",
    desc_ru: "Шоколадный торт с лесными ягодами (500 г).",
  },
  "KUK-005": {
    image_slug: "kuk-005",
    visual_scale: 0.57,
    visual_rotate: 0,
    visual_offset_x: 0,
    visual_offset_y: 4,
    shadow_intensity: 0.38,
    shadow_offset_x: 10,
    shadow_offset_y: 18,
    shadow_blur: 24,
    desc_lv: "Šokolādes siera kūka ar cepumu kraukšķiem (500 g). Atkausēt 30 minūtes istabas temperatūrā.",
    desc_en: "Frozen chocolate cheesecake with crunchy cookie pieces (500 g). Thaw 30 minutes at room temperature.",
    desc_ru: "Шоколадный чизкейк с хрустящим печеньем (500 г).",
  },
  "KUK-006": {
    desc_lv: "Šokolādes kūka ar Rīgas Melnā Balzama Upeņu® akcentu (500 g). Atkausēt 30 minūtes.",
    desc_en: "Frozen chocolate cake accented with Riga Black Balsam Blackcurrant (500 g).",
    desc_ru: "Шоколадный торт с Рижским чёрным бальзамом и смородиной (500 г).",
  },
  "KUK-007": {
    desc_lv: "Illy kapučīno un šokolādes saldētā kūka (500 g). Atkausēt 30 minūtes.",
    desc_en: "Illy Cappuccino chocolate cake (500 g). Thaw 30 minutes before serving.",
    desc_ru: "Шоколадный торт Illy Капучино (500 г).",
  },
  "KUK-008": {
    image_slug: "kuk-008",
    visual_scale: 0.48,
    visual_rotate: 0,
    visual_offset_x: 0,
    visual_offset_y: 4,
    shadow_intensity: 0.35,
    shadow_offset_x: 8,
    shadow_offset_y: 14,
    shadow_blur: 20,
    desc_lv: "Mīksts berlīners ar sāļās karameles krēma pildījumu.",
    desc_en: "Soft Berliner pastry filled with salted caramel cream.",
    desc_ru: "Воздушный берлинер с кремом из солёной карамели.",
  },
  "KUK-009": {
    image_slug: "kuk-009",
    visual_scale: 0.48,
    visual_rotate: 0,
    visual_offset_x: 0,
    visual_offset_y: 4,
    shadow_intensity: 0.35,
    shadow_offset_x: 8,
    shadow_offset_y: 14,
    shadow_blur: 20,
    desc_lv: "Berlīners ar maigu pistāciju krēma un aveņu ievārījuma pildījumu.",
    desc_en: "Berliner filled with pistachio cream and tart raspberry jam.",
    desc_ru: "Берлинер с фисташковым кремом и малиновым джемом.",
  },
  "KUK-010": {
    desc_lv: "Klasisks eklērs ar vārītā krēma pildījumu — viens no iecienītākajiem Kūkotavā.",
    desc_en: "Classic choux éclair filled with silky custard cream — a guest favorite.",
    desc_ru: "Классический эклер с заварным кремом.",
  },
  "KUK-011": {
    image_slug: "kuk-011",
    visual_scale: 0.72,
    visual_rotate: -6,
    visual_offset_x: 0,
    visual_offset_y: 4.5,
    shadow_intensity: 0.34,
    shadow_offset_x: 8,
    shadow_offset_y: 15,
    shadow_blur: 20,
    is_featured: 1,
    desc_lv: "Kūkotavas leģendārais plaucētās mīklas eklērs ar bagātīgu pistāciju krēmu un zelta K medaljonu.",
    desc_en: "Signature choux éclair finished with creamy pistachio glaze, crushed pistachios, and our gold K medallion.",
    desc_ru: "Фирменный эклер с фисташковым кремом и золотым медальоном K.",
  },
  "KUK-012": {
    image_slug: "kuk-012",
    visual_scale: 0.72,
    visual_rotate: 5,
    visual_offset_x: 0,
    visual_offset_y: 4.5,
    shadow_intensity: 0.36,
    shadow_offset_x: 8,
    shadow_offset_y: 15,
    shadow_blur: 20,
    is_featured: 1,
    desc_lv: "Tumšās šokolādes glazūrā tērpts eklērs ar šokolādes krēmu un kraukšķīgām šokolādes skaidiņām.",
    desc_en: "Rich dark chocolate cream éclair crowned with tempered chocolate curls and the house K emblem.",
    desc_ru: "Эклер с шоколадным кремом и шоколадной стружкой.",
  },
  "KUK-013": {
    image_slug: "kuk-013",
    visual_scale: 0.64,
    visual_rotate: -38,
    visual_offset_x: 1,
    visual_offset_y: 4,
    shadow_intensity: 0.32,
    shadow_offset_x: 8,
    shadow_offset_y: 14,
    shadow_blur: 20,
    is_prototype_asset: 1,
    desc_lv: "Pasifloras krēma eklērs ar svaigiem augļu akcentiem (katalogā norādīts ar meringu; foto ir prototipa versija).",
    desc_en: "Passion fruit cream éclair finished with fresh passion fruit glaze (listed with meringue; prototype asset shown).",
    desc_ru: "Эклер с кремом из маракуйи (прототип изображения).",
  },
  "KUK-014": {
    image_slug: "kuk-014",
    visual_scale: 0.50,
    visual_rotate: 0,
    visual_offset_x: 0,
    visual_offset_y: 4,
    shadow_intensity: 0.36,
    shadow_offset_x: 8,
    shadow_offset_y: 16,
    shadow_blur: 22,
    is_featured: 1,
    desc_lv: "Tradicionālā Latvijas Vecrīga — gaisīga plaucētā mīkla ar bagātīgu krēmu, šokolādes skaidiņām un pūdercukuru.",
    desc_en: "Beloved Latvian choux pastry puff filled with whipped cream, dark chocolate curls, and dusted sugar.",
    desc_ru: "Традиционное латвийское пирожное «Вецрига» из заварного теста с кремом.",
  },
  "KUK-015": {
    image_slug: "kuk-015",
    visual_scale: 0.54,
    visual_rotate: -8,
    visual_offset_x: 0,
    visual_offset_y: 4,
    shadow_intensity: 0.34,
    shadow_offset_x: 8,
    shadow_offset_y: 15,
    shadow_blur: 20,
    is_featured: 1,
    desc_lv: "Kārtaina, maiga medus kūka ar karamelizēta medus drumstalām — Kūkotavas mūžīgā klasika kopš 2009. gada.",
    desc_en: "Layered artisanal honey cake finished with golden toasted honey crumbs — a Riga house classic.",
    desc_ru: "Нежный многослойный медовый торт — визитная карточка Kūkotava.",
  },
  "KUK-016": {
    image_slug: "kuk-016",
    visual_scale: 0.56,
    visual_rotate: -5,
    visual_offset_x: 0,
    visual_offset_y: 4,
    shadow_intensity: 0.35,
    shadow_offset_x: 8,
    shadow_offset_y: 15,
    shadow_blur: 20,
    desc_lv: "Kraukšķīgas kārtainās mīklas un vaniļas vārītā krēma Napoleons.",
    desc_en: "Flaky puff pastry layers interleaved with smooth vanilla custard cream.",
    desc_ru: "Слоёный торт «Наполеон» с нежным заварным кремом.",
  },
  "KUK-017": {
    desc_lv: "Rabarberu plātsmaize ar vieglām olbaltuma putām.",
    desc_en: "Traditional rhubarb tray bake topped with light meringue foam.",
    desc_ru: "Пирог с ревенём и взбитым белком.",
  },
  "KUK-018": {
    desc_lv: "Sulīga plūmju plātsmaize pēc mājas receptes.",
    desc_en: "Home-style baked plum tray pastry.",
    desc_ru: "Домашний сливовый пирог.",
  },
  "KUK-019": {
    desc_lv: "Ogu un maiga biezpiena plātsmaize.",
    desc_en: "Seasonal berries baked over smooth curd cheese.",
    desc_ru: "Творожный пирог с ягодами.",
  },
  "KUK-020": {
    desc_lv: "Kārtainā ābolu plātsmaize ar kraukšķīgu virskārtu.",
    desc_en: "Flaky puff pastry apple tray bake.",
    desc_ru: "Слоёный яблочный пирог.",
  },
  "KUK-021": {
    desc_lv: "Biezpiena plātsmaize ar saldām aprikozēm.",
    desc_en: "Curd cheese tray bake studded with apricots.",
    desc_ru: "Творожный пирог с абрикосами.",
  },
  "KUK-022": {
    desc_lv: "Karamelizēts franču kanelē ar maigu vaniļas-ruma noti.",
    desc_en: "Caramelized French canelé with a crisp crust and tender center.",
    desc_ru: "Классическое французское пирожное канеле.",
  },
  "KUK-023": {
    desc_lv: "Kūkotavas lielo cepumu izlase kastītē.",
    desc_en: "Assortment box of Kūkotava’s freshly baked signature cookies.",
    desc_ru: "Ассорти большого домашнего печенья Kūkotava.",
  },
  "KUK-024": {
    vessel_type: "bottle",
    liquid_preset: "still-water",
    is_hot: 0,
    desc_lv: "Toskānas negāzēts dabīgais minerālūdens stikla pudelē.",
    desc_en: "Smooth Tuscan still natural mineral water served chilled.",
    desc_ru: "Негазированная минеральная вода Acqua Panna.",
  },
  "KUK-025": {
    vessel_type: "bottle",
    liquid_preset: "sparkling-water",
    is_hot: 0,
    desc_lv: "Smalki dzirkstošs itāļu dabīgais minerālūdens.",
    desc_en: "Crisp Italian sparkling mineral water served chilled.",
    desc_ru: "Газированная минеральная вода S.Pellegrino.",
  },
};

// Verified in-café hot coffee & tea service items (confirmed served in-café on kukotava guides & illy reference;
// online EUR prices are intentionally left null so CMS owner sets exact current cafe prices without inventing pricing).
const CAFE_BEVERAGES = [
  {
    id: "KUK-BEV-01",
    category_id: "kafija-un-karstie",
    product_type: "beverage",
    slug: "espresso",
    name_lv: "Espresso",
    name_en: "Espresso",
    name_ru: "Эспрессо",
    short_description_lv: "Bagātīgs itāļu espresso ar zeltainu riekstu krēmas kārtiņu — ideāls pāris tumšās šokolādes eklēram.",
    short_description_en: "Concentrated Italian espresso crowned with dense hazelnut crema — ideal alongside dark chocolate desserts.",
    short_description_ru: "Классический итальянский эспрессо с бархатистой крема.",
    price_eur: null,
    vessel_type: "cup",
    liquid_preset: "espresso",
    is_hot: 1,
    display_order: 1,
    is_featured: 1,
    source_note: "Verified on-site café beverage menu category; exact café EUR price left null until confirmed by owner in CMS.",
  },
  {
    id: "KUK-BEV-02",
    category_id: "kafija-un-karstie",
    product_type: "beverage",
    slug: "cappuccino",
    name_lv: "Kapučīno",
    name_en: "Cappuccino",
    name_ru: "Капучино",
    short_description_lv: "Sabalansēts espresso, tvaicēts piens un zīdainas mikroputas Kūkotavas porcelāna tasītē.",
    short_description_en: "Balanced espresso with velvety micro-foam served in Kūkotava’s double-rimmed porcelain cup.",
    short_description_ru: "Сбалансированный капучино с нежной молочной пенкой.",
    price_eur: null,
    vessel_type: "cup",
    liquid_preset: "cappuccino",
    is_hot: 1,
    display_order: 2,
    is_featured: 1,
    source_note: "Verified on-site café beverage menu category & Illy Cappuccino reference; price editable in CMS.",
  },
  {
    id: "KUK-BEV-03",
    category_id: "kafija-un-karstie",
    product_type: "beverage",
    slug: "caffe-latte",
    name_lv: "Caffè Latte",
    name_en: "Caffè Latte",
    name_ru: "Латте",
    short_description_lv: "Maiga piena kafija ar samtainu virskārtu rāmiem rītiem Tērbatas ielā.",
    short_description_en: "Silky steamed milk poured gently over espresso for unhurried mornings on Tērbatas Street.",
    short_description_ru: "Нежный латте с бархатистой молочной пенкой.",
    price_eur: null,
    vessel_type: "cup",
    liquid_preset: "latte",
    is_hot: 1,
    display_order: 3,
    is_featured: 1,
    source_note: "Verified on-site café beverage menu category; price editable in CMS.",
  },
  {
    id: "KUK-BEV-04",
    category_id: "kafija-un-karstie",
    product_type: "beverage",
    slug: "karsta-sokolade",
    name_lv: "Karstā šokolāde",
    name_en: "Hot Chocolate",
    name_ru: "Горячий шоколад",
    short_description_lv: "Bieza, tumša un aromātiska kakao un šokolādes dzēriena krūze saldummīļiem.",
    short_description_en: "Velvety dark drinking chocolate crafted for unhurried Riga afternoons.",
    short_description_ru: "Густой горячий шоколад с насыщенным ароматом какао.",
    price_eur: null,
    vessel_type: "cup",
    liquid_preset: "hot-chocolate",
    is_hot: 1,
    display_order: 4,
    is_featured: 0,
    source_note: "Verified on-site café beverage menu category; price editable in CMS.",
  },
  {
    id: "KUK-BEV-05",
    category_id: "kafija-un-karstie",
    product_type: "beverage",
    slug: "teja-izlase",
    name_lv: "Klasiskā tēja",
    name_en: "Classic Loose-Leaf Tea",
    name_ru: "Листовой чай",
    short_description_lv: "Melnās, zaļās un zāļu tēju izlase pasniegta siltā porcelānā.",
    short_description_en: "Aromatic selection of black, green, and herbal teas served hot in house porcelain.",
    short_description_ru: "Ароматный листовой чёрный, зелёный и травяной чай.",
    price_eur: null,
    vessel_type: "cup",
    liquid_preset: "tea",
    is_hot: 1,
    display_order: 5,
    is_featured: 0,
    source_note: "Verified on-site café beverage menu category; price editable in CMS.",
  },
];

function createSchema(db) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name_lv TEXT NOT NULL,
      name_en TEXT NOT NULL,
      name_ru TEXT,
      kind TEXT NOT NULL CHECK (kind IN ('dessert', 'beverage')),
      display_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL REFERENCES categories(id) ON UPDATE CASCADE,
      product_type TEXT NOT NULL CHECK (product_type IN ('dessert', 'beverage')),
      slug TEXT NOT NULL UNIQUE,
      name_lv TEXT NOT NULL,
      name_en TEXT NOT NULL,
      name_ru TEXT,
      short_description_lv TEXT,
      short_description_en TEXT,
      short_description_ru TEXT,
      price_eur REAL,
      currency TEXT NOT NULL DEFAULT 'EUR',
      weight_g INTEGER,
      diameter_cm REAL,
      servings INTEGER,
      ingredients_lv TEXT,
      ingredients_en TEXT,
      allergens_lv TEXT,
      allergens_en TEXT,
      availability_status TEXT NOT NULL DEFAULT 'listed' CHECK (availability_status IN ('listed', 'unconfirmed', 'sold_out')),
      is_available INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1,
      is_public INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0,
      image_slug TEXT,
      image_url_custom TEXT,
      is_prototype_asset INTEGER NOT NULL DEFAULT 0,
      visual_scale REAL NOT NULL DEFAULT 0.60,
      visual_rotate REAL NOT NULL DEFAULT 0,
      visual_offset_x REAL NOT NULL DEFAULT 0,
      visual_offset_y REAL NOT NULL DEFAULT 4,
      shadow_intensity REAL NOT NULL DEFAULT 0.35,
      shadow_offset_x REAL NOT NULL DEFAULT 8,
      shadow_offset_y REAL NOT NULL DEFAULT 16,
      shadow_blur REAL NOT NULL DEFAULT 22,
      vessel_type TEXT NOT NULL DEFAULT 'plate' CHECK (vessel_type IN ('plate', 'cup', 'bottle')),
      liquid_preset TEXT,
      is_hot INTEGER NOT NULL DEFAULT 0,
      source_note TEXT,
      csv_source_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS branches (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address_line TEXT NOT NULL,
      postal_code TEXT,
      city TEXT NOT NULL DEFAULT 'Rīga',
      country TEXT NOT NULL DEFAULT 'Latvia',
      phone TEXT,
      email TEXT,
      hours_lv TEXT NOT NULL,
      hours_en TEXT NOT NULL,
      hours_ru TEXT,
      latitude REAL,
      longitude REAL,
      maps_embed_url TEXT NOT NULL,
      maps_directions_url TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      is_primary INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0,
      note TEXT
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'owner',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      ip_address TEXT,
      user_agent TEXT
    );
  `);
}

function seedSettings(db) {
  const settings = {
    brand_name: "Kūkotava",
    established_year: "2009",
    legal_entity: "Kūkotava SIA (Reģ. Nr. 40203005888)",
    tagline_lv: "Vieta, kur saldināt dzīvi.",
    tagline_en: "A place to sweeten life.",
    tagline_ru: "Место, где жизнь становится слаще.",
    hero_eyebrow_lv: "Kūkotavas galdiņš · Kopš 2009. gada",
    hero_eyebrow_en: "At the Kūkotava Table · Since 2009",
    hero_eyebrow_ru: "Столик Kūkotava · С 2009 года",
    story_title_lv: "Roku darbs, smalki rituāli un laiks nesteidzīgai baudai",
    story_title_en: "Handmade Pâtisserie & Quiet Riga Café Rituals",
    story_title_ru: "Ручная кондитерская и уютные ритуалы Риги",
    story_body_lv:
      "Kopš 2009. gada Kūkotava Rīgas centrā ir vieta, kur dienas ritms kļūst mierīgāks. Katrs eklērs, medus kūkas šķēle, Vecrīga un šokolādes torte top ar cieņu pret klasiskām konditorejas tradīcijām un pasniegta mūsu pašu zīmola porcelānā — lai mirklis pie galdiņa būtu īsts un nesteidzīgs.",
    story_body_en:
      "Since 2009, Kūkotava has welcomed guests in central Riga for unhurried coffee and handmade European pâtisserie. Every éclair, honey cake slice, traditional Latvian Vecrīga, and chocolate torte is crafted with classical discipline and served on Kūkotava’s own double-rimmed porcelain tableware.",
    story_body_ru:
      "С 2009 года кондитерская Kūkotava в центре Риги приглашает гостей на неспешный кофе и десерты ручной работы. Каждый эклер, кусочек медового торта и традиционная «Вецрига» подаются на фирменном фарфоре дома.",
    story_secondary_lv:
      "Tērbatas ielā 12-1 satiekas franču konditorejas smalkums un Latvijas iecienītākās garšas — no svaigi pildītiem pistāciju un šokolādes eklēriem līdz saldētām šokolādes tortēm svētku galdam.",
    story_secondary_en:
      "At Tērbatas iela 12-1, French pastry craft meets Riga’s most cherished flavors—from pistachio and dark chocolate éclairs to frozen chocolate celebration cakes.",
    story_secondary_ru:
      "На улице Тербатас 12-1 встречаются тонкость французской кондитерской школы и любимые рижские вкусы.",
    contact_phone: "+371 67 28 38 08",
    contact_email: "kukotava@kukotava.eu",
    website_url: "https://www.kukotava.eu/",
    facebook_url: "https://www.facebook.com/kukotavariga",
    instagram_url: "https://www.instagram.com/kukotava_cafe/",
    wolt_url: "https://wolt.com/lv/lva/riga/venue/kukotava",
    privacy_notice_lv:
      "Šī vietne saglabā tikai jūsu izvēlēto valodu pārlūkprogrammā un tehniskos sesijas sīkfailus administrācijas panelī. Kartes ielāde notiek tikai pēc jūsu pieprasījuma.",
    privacy_notice_en:
      "This site stores only your language choice locally and uses HTTP-only cookies strictly for authenticated CMS sessions. Embedded maps load only upon visitor interaction.",
    privacy_notice_ru:
      "Сайт сохраняет только выбранный язык и технические cookie-файлы для входа в панель управления. Карта загружается по вашему запросу.",
  };

  const upsert = db.prepare(`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `);
  for (const [k, v] of Object.entries(settings)) {
    upsert.run(k, String(v));
  }
}

function seedBranches(db) {
  const branches = [
    {
      id: "terbatas-12-1",
      name: "Kūkotava — Tērbatas iela 12-1",
      address_line: "Tērbatas iela 12-1, Centra rajons",
      postal_code: "LV-1050",
      city: "Rīga",
      country: "Latvia",
      phone: "+371 67 28 38 08",
      email: "kukotava@kukotava.eu",
      hours_lv: "Pr–Se 10:00–20:00 · Sv 10:00–18:00",
      hours_en: "Mon–Sat 10:00–20:00 · Sun 10:00–18:00",
      hours_ru: "Пн–Сб 10:00–20:00 · Вс 10:00–18:00",
      latitude: 56.95339364,
      longitude: 24.12081063,
      maps_embed_url: "https://www.google.com/maps?q=T%C4%93rbatas+iela+12-1,+R%C4%ABga,+LV-1050&hl=lv&z=16&output=embed",
      maps_directions_url: "https://www.google.com/maps/search/?api=1&query=K%C5%ABkotava+T%C4%93rbatas+iela+12-1+R%C4%ABga",
      is_active: 1,
      is_primary: 1,
      display_order: 1,
      note: "Active flagship café verified on kukotava.eu and Wolt.",
    },
    {
      id: "antonijas-11",
      name: "Kūkotava — Antonijas iela 11 (Nepieciešama apstiprināšana)",
      address_line: "Antonijas iela 11, Klusais centrs",
      postal_code: "LV-1010",
      city: "Rīga",
      country: "Latvia",
      phone: "+371 67 28 38 08",
      email: "kukotava@kukotava.eu",
      hours_lv: "Darba laiks apstiprināms CMS",
      hours_en: "Hours pending owner verification in CMS",
      hours_ru: "График уточняется",
      latitude: 56.9571,
      longitude: 24.1095,
      maps_embed_url: "https://www.google.com/maps?q=Antonijas+iela+11,+R%C4%ABga&hl=lv&z=16&output=embed",
      maps_directions_url: "https://www.google.com/maps/search/?api=1&query=Antonijas+iela+11+R%C4%ABga",
      is_active: 0,
      is_primary: 0,
      display_order: 2,
      note: "Secondary address appears on third-party travel aggregators only; inactive until verified by owner in /admin.",
    },
  ];

  const stmt = db.prepare(`
    INSERT INTO branches (
      id, name, address_line, postal_code, city, country, phone, email,
      hours_lv, hours_en, hours_ru, latitude, longitude, maps_embed_url, maps_directions_url,
      is_active, is_primary, display_order, note
    ) VALUES (
      @id, @name, @address_line, @postal_code, @city, @country, @phone, @email,
      @hours_lv, @hours_en, @hours_ru, @latitude, @longitude, @maps_embed_url, @maps_directions_url,
      @is_active, @is_primary, @display_order, @note
    )
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      address_line = excluded.address_line,
      hours_lv = excluded.hours_lv,
      hours_en = excluded.hours_en,
      hours_ru = excluded.hours_ru,
      is_active = excluded.is_active,
      is_primary = excluded.is_primary,
      note = excluded.note
  `);
  for (const b of branches) {
    stmt.run(b);
  }
}

function hashPasswordScrypt(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

function ensureBootstrapAdmin(db) {
  const existing = db.prepare("SELECT COUNT(*) as c FROM admin_users").get();
  const envEmail = process.env.ADMIN_BOOTSTRAP_EMAIL;
  const envPass = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (existing.c === 0 && envEmail && envPass) {
    db.prepare(`
      INSERT INTO admin_users (id, email, name, password_hash, role)
      VALUES (?, ?, ?, ?, 'owner')
    `).run("admin-owner", envEmail.trim().toLowerCase(), "Kūkotava Owner", hashPasswordScrypt(envPass));
    console.log(`Seeded admin account for ${envEmail} from environment variables.`);
  } else if (existing.c === 0) {
    console.log("No admin user seeded yet. Run with ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD to create initial CMS login.");
  }
}

export function runImport() {
  const db = new DatabaseSync(DB_PATH);
  createSchema(db);

  // Upsert categories
  const catStmt = db.prepare(`
    INSERT INTO categories (id, name_lv, name_en, name_ru, kind, display_order, is_active)
    VALUES (@id, @name_lv, @name_en, @name_ru, @kind, @display_order, 1)
    ON CONFLICT(id) DO UPDATE SET
      name_lv = excluded.name_lv,
      name_en = excluded.name_en,
      name_ru = excluded.name_ru,
      kind = excluded.kind,
      display_order = excluded.display_order
  `);
  for (const cat of Object.values(CATEGORY_META)) {
    catStmt.run(cat);
  }

  const csvRows = parseCsvWithBom(CSV_PATH);
  const prodStmt = db.prepare(`
    INSERT INTO products (
      id, category_id, product_type, slug, name_lv, name_en, name_ru,
      short_description_lv, short_description_en, short_description_ru,
      price_eur, currency, weight_g, diameter_cm, servings,
      ingredients_lv, ingredients_en, allergens_lv, allergens_en,
      availability_status, is_available, is_active, is_public, is_featured, display_order,
      image_slug, is_prototype_asset,
      visual_scale, visual_rotate, visual_offset_x, visual_offset_y,
      shadow_intensity, shadow_offset_x, shadow_offset_y, shadow_blur,
      vessel_type, liquid_preset, is_hot, source_note, csv_source_url, updated_at
    ) VALUES (
      @id, @category_id, @product_type, @slug, @name_lv, @name_en, @name_ru,
      @short_description_lv, @short_description_en, @short_description_ru,
      @price_eur, @currency, @weight_g, @diameter_cm, @servings,
      @ingredients_lv, @ingredients_en, @allergens_lv, @allergens_en,
      @availability_status, @is_available, @is_active, @is_public, @is_featured, @display_order,
      @image_slug, @is_prototype_asset,
      @visual_scale, @visual_rotate, @visual_offset_x, @visual_offset_y,
      @shadow_intensity, @shadow_offset_x, @shadow_offset_y, @shadow_blur,
      @vessel_type, @liquid_preset, @is_hot, @source_note, @csv_source_url, datetime('now')
    )
    ON CONFLICT(id) DO UPDATE SET
      category_id = excluded.category_id,
      product_type = excluded.product_type,
      name_lv = excluded.name_lv,
      name_en = excluded.name_en,
      price_eur = excluded.price_eur,
      availability_status = excluded.availability_status,
      is_available = excluded.is_available,
      image_slug = excluded.image_slug,
      updated_at = datetime('now')
  `);

  csvRows.forEach((row, index) => {
    const cat = CATEGORY_META[row.category_lv];
    if (!cat) {
      throw new Error(`Unknown category in CSV: ${row.category_lv}`);
    }
    const defaults = SKU_VISUAL_DEFAULTS[row.id] || {};
    const productType = cat.kind;
    const isAvailable = row.availability === "listed" ? 1 : 0;
    const nameLv = row.name_lv.replace(/\.$/, "");
    const nameEn = (row.name_en || row.name_lv).replace(/\.$/, "");
    const slug = `${row.id.toLowerCase()}-${slugify(nameEn)}`;

    prodStmt.run({
      id: row.id,
      category_id: cat.id,
      product_type: productType,
      slug,
      name_lv: nameLv,
      name_en: nameEn,
      name_ru: null,
      short_description_lv: defaults.desc_lv || null,
      short_description_en: defaults.desc_en || null,
      short_description_ru: defaults.desc_ru || null,
      price_eur: row.price_eur ? Number(row.price_eur) : null,
      currency: row.currency || "EUR",
      weight_g: row.weight_g ? Number(row.weight_g) : null,
      diameter_cm: row.diameter_cm ? Number(row.diameter_cm) : null,
      servings: row.servings ? Number(row.servings) : null,
      ingredients_lv: row.ingredients || null,
      ingredients_en: row.ingredients || null,
      allergens_lv: row.allergens || null,
      allergens_en: row.allergens || null,
      availability_status: row.availability || "listed",
      is_available: isAvailable,
      is_active: 1,
      is_public: 1,
      is_featured: defaults.is_featured || (row.popular && row.popular !== "not_marked" && row.popular !== "unknown" ? 1 : 0),
      display_order: index + 1,
      image_slug: defaults.image_slug || null,
      is_prototype_asset: defaults.is_prototype_asset || 0,
      visual_scale: defaults.visual_scale ?? 0.58,
      visual_rotate: defaults.visual_rotate ?? 0,
      visual_offset_x: defaults.visual_offset_x ?? 0,
      visual_offset_y: defaults.visual_offset_y ?? 4,
      shadow_intensity: defaults.shadow_intensity ?? 0.35,
      shadow_offset_x: defaults.shadow_offset_x ?? 8,
      shadow_offset_y: defaults.shadow_offset_y ?? 16,
      shadow_blur: defaults.shadow_blur ?? 22,
      vessel_type: defaults.vessel_type || (productType === "beverage" ? "bottle" : "plate"),
      liquid_preset: defaults.liquid_preset || null,
      is_hot: defaults.is_hot ?? 0,
      source_note: row.notes || row.description_basis || null,
      csv_source_url: row.source_url || null,
    });
  });

  // Insert verified in-café hot beverage records
  const bevStmt = db.prepare(`
    INSERT INTO products (
      id, category_id, product_type, slug, name_lv, name_en, name_ru,
      short_description_lv, short_description_en, short_description_ru,
      price_eur, currency, availability_status, is_available, is_active, is_public,
      is_featured, display_order, vessel_type, liquid_preset, is_hot, source_note, updated_at
    ) VALUES (
      @id, @category_id, @product_type, @slug, @name_lv, @name_en, @name_ru,
      @short_description_lv, @short_description_en, @short_description_ru,
      @price_eur, 'EUR', 'listed', 1, 1, 1,
      @is_featured, @display_order, @vessel_type, @liquid_preset, @is_hot, @source_note, datetime('now')
    )
    ON CONFLICT(id) DO UPDATE SET
      name_lv = excluded.name_lv,
      name_en = excluded.name_en,
      name_ru = excluded.name_ru,
      liquid_preset = excluded.liquid_preset,
      is_hot = excluded.is_hot,
      updated_at = datetime('now')
  `);
  for (const b of CAFE_BEVERAGES) {
    bevStmt.run(b);
  }

  seedSettings(db);
  seedBranches(db);
  ensureBootstrapAdmin(db);

  const summary = db
    .prepare(
      `SELECT
         COUNT(*) as total,
         SUM(CASE WHEN product_type='dessert' THEN 1 ELSE 0 END) as desserts,
         SUM(CASE WHEN product_type='beverage' THEN 1 ELSE 0 END) as beverages,
         SUM(CASE WHEN product_type='dessert' AND is_active=1 AND is_public=1 AND is_available=1 AND image_slug IS NOT NULL THEN 1 ELSE 0 END) as hero_eligible
       FROM products`
    )
    .get();
  console.log("CSV import & DB normalization complete:", summary, "DB:", DB_PATH);
  db.close();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runImport();
}
