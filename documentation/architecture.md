# System Architecture & Database Design — Kūkotava

## 1. Architectural Separation

The application is structured as a decoupled full-stack system enforcing strict frontend minimalism:

1. **Public Flagship Website (`/frontend`)**
   - Pure React (`react`, `react-dom` ONLY) + JavaScript + JSX + pure CSS compiled by Vite.
   - Zero TypeScript, zero CSS frameworks (no Tailwind/MUI/Bootstrap), zero external animation/carousel/routing/i18n/map libraries.
   - All carousel timing, pointer gestures, 3D plate motion, cup liquid masking, scroll reveal, and localization (`lv`, `en`, `ru`) are written natively inside `frontend/src/hooks/` and `frontend/src/components/`.
   - Consumes live data exclusively via native `fetch` against `/api/public/*`.

2. **REST API & Protected CMS (`/backend`)**
   - Pure JavaScript Next.js App Router application acting strictly as the REST JSON API and authenticated Admin CMS (`/admin`, `/admin/login`).
   - Does not replace or wrap the public SPA.

3. **Persistent Data & Asset Pipeline (`/data`, `/assets`)**
   - **`data/kukotava.sqlite`**: Persistent SQLite relational database accessed via Node 22 built-in `node:sqlite` (`DatabaseSync`) with Write-Ahead Logging (`PRAGMA journal_mode = WAL`) and foreign key enforcement (`PRAGMA foreign_keys = ON`).
   - **`data/uploads/`**: Persistent storage for owner-uploaded product photography validated by magic-byte inspection.
   - **`assets/`**: Untouched 4K masters (`assets/masters/`), 4K landscape & portrait backgrounds (`assets/backgrounds/`), and responsive AVIF/WebP/PNG derivatives (`assets/derivatives/`).

---

## 2. Database Choice Rationale (`node:sqlite` / SQLite)

- **Why SQLite:** Kūkotava’s catalog (~25–150 artisanal items, categories, café settings, and branches) is compact, structured, read-heavy, and single-owner administered. SQLite provides zero-latency local reads, ACID transactions, relational foreign keys, single-file backups, and zero external database daemon overhead on a persistent disk VPS or container volume.
- **Zero Native Addon Fragility:** Using Node.js v22’s built-in `node:sqlite` avoids C++ native compiler toolchain mismatches during deployment. *(If deploying to a stateless serverless platform without persistent writable disk, swap `backend/lib/db.js` to an external managed Postgres/LibSQL driver keeping the exact relational schema below.)*

---

## 3. Relational Database Schema

### `categories`
| Column | Type | Purpose |
|---|---|---|
| `id` | `TEXT PRIMARY KEY` | Category URL slug (`ekleri-un-kucinas`, etc.) |
| `name_lv`, `name_en`, `name_ru` | `TEXT` | Multilingual titles |
| `kind` | `TEXT` | `'dessert'` or `'beverage'` |
| `display_order` | `INTEGER` | Sort priority |
| `is_active` | `INTEGER` | Soft visibility flag (`0`/`1`) |

### `products`
| Column | Type | Purpose |
|---|---|---|
| `id` | `TEXT PRIMARY KEY` | SKU (`KUK-001`..`KUK-025`, `KUK-BEV-*`, or CMS ID) |
| `category_id` | `TEXT FK` | References `categories(id)` |
| `product_type` | `TEXT` | `'dessert'` or `'beverage'` |
| `slug` | `TEXT UNIQUE` | Canonical slug |
| `name_lv/en/ru` | `TEXT` | Multilingual names |
| `short_description_lv/en/ru` | `TEXT` | Editorial description |
| `price_eur` | `REAL` | Nullable for unpriced in-café items |
| `weight_g`, `diameter_cm`, `servings` | `INTEGER/REAL` | Verified sizing metadata |
| `ingredients_lv/en`, `allergens_lv/en` | `TEXT` | Verified dietary information |
| `availability_status` | `TEXT` | `'listed'`, `'unconfirmed'`, or `'sold_out'` |
| `is_available`, `is_active`, `is_public`, `is_featured` | `INTEGER` | Visibility & eligibility flags |
| `display_order` | `INTEGER` | Ordering priority |
| `image_slug`, `image_url_custom`, `is_prototype_asset` | `TEXT/INTEGER` | Derivative asset slug or CMS upload URL |
| `visual_scale`, `visual_rotate`, `visual_offset_x`, `visual_offset_y` | `REAL` | CSS custom property calibration for porcelain plate |
| `shadow_intensity`, `shadow_offset_x`, `shadow_offset_y`, `shadow_blur` | `REAL` | Dynamic contact shadow calibration |
| `vessel_type`, `liquid_preset`, `is_hot` | `TEXT/INTEGER` | `'plate'`, `'cup'`, `'bottle'`; CSS liquid styling & hot-drink steam |

### `branches`, `site_settings`, `admin_users`, `admin_sessions`
- `branches`: Supports multi-location switching (addresses, localized hours, coordinates, embed & direction links, `is_active`, `is_primary`).
- `site_settings`: Owner-editable brand story, phone, email, Instagram/Facebook/Wolt URLs, and privacy notice.
- `admin_users`: Stores email, role (`owner`), and salted `scrypt` password hashes (`scrypt:<salt>:<hex>`).
- `admin_sessions`: Persists HMAC-SHA256 hashed session tokens in SQLite for restart resilience and instant logout revocation.

---

## 4. Security Architecture

- **Password Storage:** `crypto.scryptSync` with 16-byte random salt and constant-time `crypto.timingSafeEqual` verification.
- **Sessions:** Cryptographically random 256-bit opaque bearer tokens stored in `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies; hashed in DB with `SESSION_SECRET`.
- **Authorization:** Every `/api/admin/*` route enforces server-side `requireAdmin(request)` returning `401` / `403` when unauthenticated or unauthorized.
- **Input Validation & Uploads:** Server-side payload validation (`backend/lib/validation.js`), strict CORS origin matching (`backend/lib/cors.js`), rate limiting (`backend/lib/rateLimit.js`), and magic-byte verification on image uploads (PNG/JPEG/WebP/AVIF, 5 MB cap).
