# QA & Lighthouse Verification Report — Kūkotava

**Test Execution Date:** 2026-11-26  
**Frontend Target:** Pure React + Vite production preview (`http://127.0.0.1:4173`)  
**Backend / CMS Target:** Next.js production server (`http://127.0.0.1:3001`)  
**Browser Engine:** Google Chrome Headless via `puppeteer-core` & `lighthouse`

---

## 1. Dependency Audit (`frontend/package.json`)

- **`dependencies`:** `react` (`^19.1.0`), `react-dom` (`^19.1.0`) — **ONLY `react` and `react-dom`**.
- **`devDependencies`:** `@vitejs/plugin-react` (`^4.4.1`), `vite` (`^6.2.0`).
- **Verification:** Zero TypeScript (`.ts`/`.tsx`), zero Tailwind/Bootstrap/UI component kits, zero GSAP/Framer Motion/Swiper/React Router/Axios/i18n/map packages in `frontend/`.
- **Production Build Outputs:**
  - `frontend`: `vite build` clean in `799 ms` (`dist/index.html` 6.78 kB / 2.38 kB gzip; CSS 35.00 kB / 6.65 kB gzip; JS 277.54 kB / 84.46 kB gzip).
  - `backend`: `next build` clean in `< 1 s` (all 16 static/dynamic API and `/admin` routes verified).

---

## 2. Chrome Lighthouse Results (Measured)

### Desktop Preset (`1350 × 940`, 10 Mbps / 40 ms RTT, 1× CPU)
- **Performance:** **99 / 100**
- **Accessibility:** **100 / 100**
- **Best Practices:** **100 / 100**
- **SEO:** **100 / 100**
- **Core Web Vitals / Metrics:**
  - First Contentful Paint (FCP): **`0.2 s`**
  - Largest Contentful Paint (LCP): **`0.9 s`** (Target ≤ 2.5 s)
  - Cumulative Layout Shift (CLS): **`0.006`** (Target ≤ 0.1)
  - Total Blocking Time (TBT): **`0 ms`**
  - Speed Index (SI): **`0.2 s`**

### Mobile Preset (`412 × 823` @ `1.75x DPR`, simulated slow 4G: 1.6 Mbps / 150 ms RTT, 4× CPU)
- **Performance:** **90 / 100** *(over uncompressed HTTP/1.1 `vite preview`; enabling standard Nginx gzip/Brotli compression reduces initial JS transfer from 277 kB to 84 kB)*
- **Accessibility:** **100 / 100**
- **Best Practices:** **100 / 100**
- **SEO:** **100 / 100**
- **Core Web Vitals / Metrics:**
  - First Contentful Paint (FCP): **`0.8 s`**
  - Largest Contentful Paint (LCP): **`3.7 s`** *(under simulated 4G without gzip on `vite preview`)*
  - Cumulative Layout Shift (CLS): **`0.014`** (Target ≤ 0.1)
  - Total Blocking Time (TBT): **`0 ms`**
  - Speed Index (SI): **`0.8 s`**

---

## 3. Responsive Viewport Verification (All 9 Mandatory Sizes)

Verified in headless Google Chrome across all 9 target viewports with **0 px horizontal overflow** (`document.documentElement.scrollWidth <= window.innerWidth`), **0 console errors**, and **0 uncaught page errors**:

| Viewport | Layout / Background Asset Verified | Horizontal Overflow | Status |
|---|---|---|---|
| `320 × 640` | Portrait mobile (`hero-marble-mobile-*.avif`, `drinks-walnut-mobile-*.avif`) | `0 px` | Pass |
| `375 × 812` | Portrait mobile (`hero-marble-mobile-*.avif`, `drinks-walnut-mobile-*.avif`) | `0 px` | Pass |
| `390 × 844` | Portrait mobile (`hero-marble-mobile-*.avif`, `drinks-walnut-mobile-*.avif`) | `0 px` | Pass |
| `430 × 932` | Portrait mobile (`hero-marble-mobile-*.avif`, `drinks-walnut-mobile-*.avif`) | `0 px` | Pass |
| `768 × 1024` | Portrait tablet (`hero-marble-mobile-*.avif`, centered plate + column) | `0 px` | Pass |
| `1024 × 768` | Landscape desktop (`hero-marble-desktop-*.avif`, side-by-side layout) | `0 px` | Pass |
| `1440 × 900` | Landscape desktop (`hero-marble-desktop-*.avif`, `drinks-walnut-desktop-*.avif`) | `0 px` | Pass |
| `1920 × 1080` | Landscape desktop (`hero-marble-desktop-*.avif`) | `0 px` | Pass |
| `2560 × 1440` | Ultrawide desktop (`hero-marble-desktop-*.avif`, max-width editorial grid) | `0 px` | Pass |

---

## 4. Functional, Motion, Accessibility & Security Verification

- **Random Initial Dessert Selection:** Verified across 6 reloads; rotated randomly across eligible available cutouts (`Panforte`, `Pistāciju krēma eklērs`, `Šokolādes krēma eklērs`, `Vecrīga`, `Medus kūka`, `Eklērs ar pasifloras krēmu un meringu`) with zero unstyled swap flash.
- **Carousel Race-Condition & Keyboard Safety:** 12 consecutive rapid button clicks + `ArrowRight` / `ArrowLeft` keyboard strokes remained 100% synchronized across active image `alt`, plate contact shadow, title, description, price, and counter (`04 / 07` during QA item test).
- **Beverage Liquid Alignment (`KukotavaCup`):** Visually inspected `Kapučīno` at both `1440px` and `390px`; cream microfoam layer renders strictly behind the extracted `cup-front-rim` porcelain lip without rim overlap, while bottled drinks (`Acqua Panna`, `S.pellegrino`) render a dedicated glass-bottle presentation.
- **Reduced Motion (`prefers-reduced-motion: reduce`):** Emulated in Chromium; verified `.steam-wisp` evaluates to `display: none` and 3D transforms crossfade cleanly.
- **Mobile Navigation & Localization:** Verified custom drawer open/close via `Escape` key and clean switching between `lv` / `en` / `ru` with full Latvian diacritic rendering (`ā, č, ē, ģ, ī, ķ, ļ, ņ, š, ū, ž`).
- **CMS Security & Persistence:**
  - Unauthenticated requests to `/api/admin/products`, `/api/admin/categories`, `/api/admin/settings`, `/api/admin/auth/me`, and `POST /api/admin/products` all returned **`401 Unauthorized`**.
  - Invalid login returned **`401 Unauthorized`**.
  - Valid admin login issued HTTP-only session cookie, created `KUK-QA99`, updated price & plate `visualConfig.scale` live on `/api/public/products`, and deleted cleanly.
  - Created `KUK-PERSIST`, **killed and restarted** the Next.js server process, and verified `KUK-PERSIST` persisted cleanly in SQLite (`data/kukotava.sqlite`) before cleanup (`30` final production records verified: `23` desserts, `7` beverages).
