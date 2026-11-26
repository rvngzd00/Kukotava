# Missing Assets & Visual Calibration Specification

All gaps between the supplied workspace assets, the 25-item CSV catalog, and production photography requirements are explicitly documented below. Missing product visuals render a graceful porcelain/editorial emblem fallback and are never replaced with generic stock photography.

---

## 1. Missing CSV Product Cutouts (12 SKUs)

| SKU | Latvian Name | English Name | Availability in CSV | Source Image Status | Fallback Behavior on Site |
|---|---|---|---|---|---|
| `KUK-006` | Rīgas Melnā Balzama Upeņu® šokolādes kūka | Riga Black Balsam Blackcurrant chocolate cake | `unconfirmed` | Not supplied locally (`source_url_found_download_not_verified` in CSV) | Editorial missing-photo porcelain medallion card in catalog drawer |
| `KUK-007` | Illy Cappuccino - šokolādes kūka | Illy Cappuccino chocolate cake | `unconfirmed` | Not supplied locally | Editorial missing-photo porcelain medallion card |
| `KUK-010` | Vārītā krēma eklērs | Custard éclair | `listed` | Not supplied locally (white-glaze custard éclair needed; supplied berry-topped éclair differs) | Excluded from Hero Plate photo carousel; shown in Catalog Index with graceful missing-photo fallback |
| `KUK-017` | Rabarberu plātsmaize ar olbaltuma putām | Rhubarb tray bake with egg-white foam | `sold_out` | Not supplied locally | Catalog Index (`Izpārdots`) with fallback card |
| `KUK-018` | Plūmju plātsmaize | Plum tray bake | `listed` | Not supplied locally | Catalog Index with graceful missing-photo fallback |
| `KUK-019` | Ogu plātsmaize ar biezpienu | Berry and curd cheese tray bake | `listed` | Not supplied locally | Catalog Index with graceful missing-photo fallback |
| `KUK-020` | Kārtainā ābolu plātsmaize | Puff pastry apple tray bake | `listed` | `placeholder_only` in CSV | Catalog Index with graceful missing-photo fallback |
| `KUK-021` | Biezpiena plātsmaize ar aprikozēm | Curd cheese and apricot tray bake | `listed` | `placeholder_only` in CSV | Catalog Index with graceful missing-photo fallback |
| `KUK-022` | Canele | Canelé | `listed` | `placeholder_only` in CSV | Catalog Index with graceful missing-photo fallback |
| `KUK-023` | Lielo cepumu asortī | Large cookie assortment | `listed` | Not supplied locally | Catalog Index with graceful missing-photo fallback |
| `KUK-024` | Acqua Panna | Acqua Panna still water | `listed` | Not supplied locally (`bottle` vessel) | Rendered as dedicated glass-bottle editorial card in `#drinks` — **never placed inside coffee cup** |
| `KUK-025` | S.pellegrino | S.Pellegrino sparkling water | `listed` | Not supplied locally (`bottle` vessel) | Rendered as dedicated green-glass bottle editorial card in `#drinks` — **never placed inside coffee cup** |

---

## 2. Prototype Cutout Fidelity Notes

- **`KUK-013` (`Eklērs ar pasifloras krēmu un meringu`):** The supplied prototype asset (`ChatGPT Image Nov 26, 2026, 05_01_29 AM-3.png`) features bright passionfruit glaze, fresh passionfruit halves, gold leaf, and edible pansies without torched meringue peaks. Flagged as `isPrototypeAsset: true` in metadata and CMS notes so the owner can replace with the final commercial photograph.
- **Unmapped Prototype Assets:** Four extra dessert cutouts (`Mixed Berry Éclair`, `Baked Cheesecake`, `Layered Raspberry Sponge`, `Tiramisu`) were supplied without CSV SKUs/prices. Stored in `assets/derivatives/prototypes/` and registered in CMS Media Picker; hidden from unverified public pricing.

---

## 3. Porcelain Cup & Beverage Layering Assessment (`KukotavaCup.png`)

- **Supplied Asset:** `KukotavaCup.png` (`1536 × 1024`, transparent RGBA) includes **cup and saucer merged in a single 3/4 front-above raster image**.
- **Required Production Enhancement:** Separate translucent layered PNG/WebP masters of (a) saucer alone and (b) empty cup outer rim with transparent inner bowl, plus calibrated top-angle poured liquid layers for photographed coffee creations.
- **Applied Honest Engineering Solution:** Using exact pixel coordinates measured from `KukotavaCup.png` (cup rim width `x: 315..1228`, curved front lip contour `y: 245..352..264`), a **pixel-accurate front-rim ceramic overlay (`cup-front-rim.webp/avif/png`)** was sliced directly from `KukotavaCup.png`. Hot beverage liquids (Espresso, Cappuccino, Caffè Latte, Hot Chocolate, Tea) sit inside the elliptical opening *between* the cup interior wall and the front rim overlay—preventing any fake overlap over the dark rim line.
- **Hot Beverage Menu Pricing Honesty:** Café hot drinks (Espresso, Cappuccino, Caffè Latte, Tea, Hot Chocolate) are confirmed part of Kūkotava's on-site Riga café service (`Illy Cappuccino` is also referenced in SKU `KUK-007`), while Wolt lists only bottled water prices (`€2.50`). Hot drinks are seeded with `priceEur: null` (`"In-café pricing"` / `"Cena kafejnīcā"`) so zero prices are fabricated, ready for instant editing in `/admin`.

---

## 4. Missing Café Photography & Custom 4K Environmental Backgrounds

- **Missing Real Café Photographs:** Zero real interior or exterior photographs of Tērbatas iela 12-1 (e.g., marble counter, navy velvet banquettes, wall moldings, antique brass chandelier, brick fireplace/cuckoo clock, facade exterior) were included in the supplied workspace directory.
- **Policy Followed:** Zero generic stock café photos or unrelated AI room interiors were introduced. In `#atmosphere`, the real composite photography (`Kukotava Pastry Collection-3.png`), branded porcelain close-up compositions (`kukotava-plate`, `kukotava-cup`, `kukotava-logo`), and editorial awaiting-photography architectural frames present authentic brand surfaces with explicit owner photo slots ready in CMS/docs.
- **Tabletop Environmental Backgrounds (`assets/backgrounds/`):** Custom 4K surface masters were synthesized deterministically to ground the plate and cup hero stages with zero unrelated scenery:
  - **Desktop Hero (`hero-marble-desktop-4k` — `3840 × 2160` landscape):** Warm white/cream Carrara marble tabletop bathed in soft left-side morning café window light, subtle hairline antique brass table inlay along top/right trim, generous left/right negative space positioned specifically for Kūkotava's 58% plate stage (`left`) and editorial typography (`right`).
  - **Mobile Hero (`hero-marble-mobile-4k` — `2160 × 3840` dedicated portrait):** Vertically oriented tabletop framing upper porcelain stage clearance below header + gentle vignette gradient in lower third so stacked mobile typography maintains `>= 7:1` contrast without heavy dark scrims.
  - **Desktop Drinks (`drinks-walnut-desktop-4k` — `3840 × 2160` landscape):** Rich dark walnut café table grain meeting veined ivory marble edge with subtle antique brass line reflection, calibrated for side-by-side cup composition (`right`) and coffee tasting notes (`left`).
  - **Mobile Drinks (`drinks-walnut-mobile-4k` — `2160 × 3840` dedicated portrait):** Vertical walnut-and-marble tabletop composition keeping top ceramic rim clean above and dark-roast warm walnut surface beneath the info stack.
  - **Desired Owner Replacement Specs:** If replaced with live photography, shoot overhead / 25° marble tabletop at Tērbatas iela 12-1 in soft diffused daylight (`5000K–5500K`), aperture `f/5.6`, preserving at least 40% clean low-frequency negative space on the typography column (`right` on desktop `#desserts`, `left` on desktop `#drinks`, lower 45% on portrait mobile).
