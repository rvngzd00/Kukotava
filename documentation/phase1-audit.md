# Phase 1 — Discovery, Asset Inventory & Brand Audit

**Project:** Kūkotava Flagship Interactive Website & Protected CMS  
**Date:** 2026-11-26  
**Workspace Root:** `/Users/rvngzd00/Desktop/KukotavaProject`

---

## 1. Official Brand & Website Audit (`https://www.kukotava.eu/` & Live Public Listings)

Directly retrieved and verified facts (zero fabricated claims):

| Field | Verified Fact | Primary Source |
|---|---|---|
| **Brand Name** | Kūkotava (*"KŪKOTAVA — since 2009 —"*) | `https://www.kukotava.eu/` & `kukotava_logo.png` |
| **Legal Entity** | Kūkotava SIA (Reg. No. `40203005888`, Legal Address: `Tērbatas iela 45-3, LV-1011, Rīga, Latvija`) | Public Digital Services Act merchant disclosure on `wolt.com/lv/lva/riga/venue/kukotava` |
| **Active Flagship Café** | **Tērbatas iela 12-1, Rīga, LV-1050, Latvia** (`lat: 56.95339364, lng: 24.12081063`) | `https://www.kukotava.eu/` & Wolt Riga |
| **Phone** | `+371 67 28 38 08` | `https://www.kukotava.eu/` |
| **Email** | `kukotava@kukotava.eu` | `https://www.kukotava.eu/` |
| **Slogan (LV)** | *"Vieta, kur saldināt dzīvi."* | Live Wolt venue short description |
| **Verified Opening Hours** | Mon–Sat `10:00 – 20:00`; Sun `10:00 – 18:00` *(early weekday morning openings such as 08:00 appear on older city guides; live platform schedule lists 10:00–20:00 / 10:00–18:00 — editable in CMS)* | `wolt.com/lv/lva/riga/venue/kukotava` (`opening_times` JSON) |
| **Official Social Channels** | Facebook: `https://www.facebook.com/kukotavariga` (HTTP 200 verified); Instagram: `https://www.instagram.com/kukotava_cafe/` (`@kukotava_cafe`) | Direct HTTP + public guide verification |
| **Antonijas iela 11 Note** | Mentioned inconsistently on third-party travel aggregators (sometimes cited as *Kūkotava La Petite* or confused with neighboring cafés on Antonijas iela 11). `kukotava.eu` and live Wolt only list **Tērbatas iela 12-1** as currently active. Therefore, `Tērbatas iela 12-1` is enabled publicly while multi-branch CMS support remains ready if the owner activates a secondary branch in `/admin`. | Cross-check of `kukotava.eu`, Wolt, and Latvian venue guides |

### Visual Identity Cues Extracted from Supplied & Official Brand Materials
1. **Official Logo (`kukotava_logo.png` — 1704 × 639 Gray+Alpha PNG):**
   - Octagonal chamfered double-hairline black border framing high-contrast editorial uppercase serif wordmark **`KŪKOTAVA`** above horizontal hairlines flanking **`since 2009`**.
2. **Official Website (`https://www.kukotava.eu/`):**
   - Stark porcelain/paper aesthetic with crisp double chamfered black corner frames and `Noto Serif` typography.
3. **Branded Porcelain Tableware (`kukotavaPlate.png`, `KukotavaCup.png`):**
   - Warm ivory/porcelain cream ceramic body (`#F5F1E8` / `#F9F7F2`) accented with **twin parallel ink-black rim bands**, high-contrast editorial serif **`KŪKOTAVA`** mark paired with calligraphic script **`Cafe`**.

---

## 2. Supplied Workspace Asset Inventory

All workspace masters were archived untouched under `assets/masters/`.

| Asset | Dimensions | Color / Alpha | Visual Finding & Required Processing |
|---|---|---|---|
| `assets/masters/kukotava-plate-original.png` | `1254 × 1254` | RGB (`corners=(255,255,255)`, opaque white surround) | Overhead porcelain dessert plate with double black rim & `"KŪKOTAVA Cafe"` at top rim; outer plate circle spans `x=45..1183, y=48..1186` centered at `(614, 617)` with baked bottom-right shadow (`1183..1253`). **Action:** Extract clean alpha porcelain cutout (`plate-clean`) + separate soft plate ambient drop shadow so the plate floats naturally on textured marble/walnut tabletops. |
| `assets/masters/kukotava-cup-original.png` | `1536 × 1024` | RGBA (`corners=(1,1,1,0)`, clean transparent) | Branded cup resting on saucer in 3/4 front-above angle (`opaque_bbox=(52,110)-(1478,959)`). Inner cup bowl spans horizontally `x=315..1228`, front black lip edge curves cleanly across `y=245..352..264`. Cup & saucer are a single raster layer. **Action:** Generate responsive WebP/AVIF derivatives plus an exact front-rim porcelain overlay cutout extracted from `KukotavaCup.png` so CSS beverage liquids sit physically *behind* the front rim. |
| `assets/masters/kukotava-logo-official.png` | `1704 × 639` | Gray+Alpha PNG (transparent) | Untouched official logo from `https://www.kukotava.eu/kukotava_logo.png`. **Action:** Convert responsive transparent WebP/AVIF + PNG derivatives (`dark` + light inverted footer option via CSS `filter` when placed on navy/charcoal). |
| `assets/masters/products/*.png` (38 files) | `1254×1254`, `2172×724`, `1536×1024` | RGBA (`corners=(0,0,0,0)` on all 37 individual cuts; `Kukotava Pastry Collection-3.png` is `1536×1024` RGBA composite) | Prototype product cutouts with crisp studio lighting and subtle soft contact edges. Note `Kukotava Pastry Collection-3.png` showcases 10 pastries on a near-transparent backdrop (`opaque_bbox=(19,26)-(1520,983)`). Several products have multiple variant angles (Panforte ×4, Chocolate Almond Cake ×3, Pistachio Éclair ×7, Chocolate Éclair ×3, Berry-Topped Éclair ×6). |

---

## 3. CSV Data Inventory & Integrity Audit (`data/kukotava_products_2026-11-26.csv`)

- **Total rows:** `25` (`KUK-001` through `KUK-025`), UTF-8 with BOM (`\ufeff`).
- **Categories (8 CSV category strings):**
  1. `Ziemassvētku deserti` (1 item: `KUK-001`)
  2. `Kūkotavas šokolādes kūkas` (6 items: `KUK-002`–`KUK-007`, 500g frozen whole cakes @ €15.00, all `unconfirmed`)
  3. `Berlīneri` (2 items: `KUK-008`–`KUK-009`, €4.00, `unconfirmed`)
  4. `Eklēri un kūciņas` (7 items: `KUK-010`–`KUK-016`, €3.75–€4.50; 6 `listed`, 1 `sold_out` [`KUK-016`])
  5. `Plātsmaizes` (5 items: `KUK-017`–`KUK-021`, €4.00; 4 `listed`, 1 `sold_out` [`KUK-017`])
  6. `Kruasāni; Canele; Madeleine` (1 item: `KUK-022`, €2.50, `listed`)
  7. `Cepumi` (1 item: `KUK-023`, €11.50, `listed`)
  8. `Dzērieni` (2 items: `KUK-024` Acqua Panna, `KUK-025` S.Pellegrino, €2.50, `listed`)
- **Unpopulated CSV fields across all 25 rows:** `diameter_cm`, `servings`, `allergens`, `ingredients` (all empty in CSV; only `weight_g=500` on `KUK-002..007`). Must remain `null`/empty in DB until verified by owner in CMS—never invented.
- **Availability breakdown:** `15 listed`, `8 unconfirmed` (`KUK-002..009`), `2 sold_out` (`KUK-016`, `KUK-017`).

### Exact CSV-to-Local-Asset Mapping

| Product ID | Latvian Name | Availability | Assigned Local Master Cutout | Flag / Status |
|---|---|---|---|---|
| `KUK-001` | Panforte | `listed` | `Radial Candied Fruit Panforte Cake-9.png` | Eligible for Hero Plate (3 Panforte alternates archived) |
| `KUK-002` | Mandeļu-šokolādes kūka | `unconfirmed` | `Glossy Chocolate Almond Swirl Torte-1.png` | Public catalog item (`unconfirmed` availability until owner confirms; 2 almond cake alternates archived) |
| `KUK-003` | Piena šokolādes kūka ar brūklenēm | `unconfirmed` | `Chocolate Berry Shavings Cake-6.png` | Public catalog item (`unconfirmed`; exact milk-chocolate + lingonberry cutout) |
| `KUK-004` | Šokolādes-meža ogu kūka | `unconfirmed` | `Chocolate Berry Celebration Cake-7.png` | Public catalog item (`unconfirmed`; exact forest berries + chocolate curls cutout) |
| `KUK-005` | Šokolādes-siera kūka ar cepumu kraukšķiem | `unconfirmed` | `Chocolate Cookie Cheesecake Top View-5.png` | Public catalog item (`unconfirmed`; exact cookie-crumb chocolate cheesecake cutout) |
| `KUK-008` | Berlīners ar sāļās karameles krēma pildījumu. | `unconfirmed` | `Caramel Brittle Berliner Doughnut-14.png` | Public catalog item (`unconfirmed`) |
| `KUK-009` | Berlīners ar pistāciju krēma un aveņu ievārījuma pildījumu | `unconfirmed` | `Pistachio Raspberry Berliner Doughnut-17.png` | Public catalog item (`unconfirmed`) |
| `KUK-011` | Pistāciju krēma eklērs | `listed` | `Pistachio Iced Éclair with Gold K Medallion-4.png` | Eligible flagship Hero Plate (`most_ordered_homepage`; 6 pistachio éclair alternates archived) |
| `KUK-012` | Šokolādes krēma eklērs | `listed` | `Chocolate Éclair with Golden K Medallion-10.png` | Eligible flagship Hero Plate (`popular`; 2 chocolate éclair alternates archived) |
| `KUK-013` | Eklērs ar pasifloras krēmu un meringu. | `listed` | `ChatGPT Image Nov 26, 2026, 05_01_29 AM-3.png` | Eligible flagship Hero Plate (prototype visual lacks piped meringue — flagged in notes & `missing-assets.md`) |
| `KUK-014` | Vecrīga | `listed` | `ChatGPT Image Nov 26, 2026, 05_01_32 AM-7.png` | Eligible flagship Hero Plate (`popular`) |
| `KUK-015` | Medus kūka | `listed` | `ChatGPT Image Nov 26, 2026, 05_01_30 AM-5.png` | Eligible flagship Hero Plate (`popular`) |
| `KUK-016` | Napoleons | `sold_out` | `ChatGPT Image Nov 26, 2026, 05_01_31 AM-6.png` | Marked `sold_out` (`isAvailable = false`, excluded from active Hero Plate unless re-enabled in CMS) |

> **6 eligible flagship desserts** (`KUK-011`, `KUK-012`, `KUK-014`, `KUK-015`, `KUK-013`, `KUK-001`) satisfy all Hero Plate eligibility rules out of the box (`isActive && isPublic && isAvailable && type === 'dessert' && validImage`), while the remaining 7 cutout-equipped products (`KUK-002..005`, `KUK-008..009`, `KUK-016`) are visible in the catalog/drawer and instantly become Hero-eligible whenever the owner toggles availability in `/admin`.

### Unmapped Prototype Cutouts Preserved in Asset Library
Four unique pastry visual styles exist in `Kukotava Products/` with no corresponding CSV row:
1. Open mixed-berry & vanilla-cream éclair (`ChatGPT Image Nov 26, 2026, 05_01_30 AM-4.png` + 5 `Berry-Topped Powdered Sugar ...` variants)
2. Classic baked cheesecake slice (`ChatGPT Image Nov 26, 2026, 05_01_33 AM-8.png`)
3. Layered raspberry sponge cake slice (`ChatGPT Image Nov 26, 2026, 05_01_33 AM-9.png`)
4. Classic tiramisu slice (`ChatGPT Image Nov 26, 2026, 05_01_34 AM-10.png`)

All are optimized into `assets/derivatives/prototypes/` and surfaced in the CMS media library (never injected with fabricated prices).
