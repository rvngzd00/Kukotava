# Asset Pipeline & Replacement Guide — Kūkotava

All original 4K/master assets are preserved untouched in `assets/masters/` and `assets/backgrounds/`, while optimized AVIF, WebP, and PNG derivatives are served to browsers from `frontend/public/media/` (and symlinked for CMS preview in `backend/public/media/`).

---

## 1. Preparing New Product Photography
For seamless placement on the porcelain plate (`#desserts`):
- **Perspective:** Top-down overhead (`90°`) studio shot, diffused lighting matching upper-left daylight.
- **Format:** Transparent RGBA `PNG` (minimum `1200 px` on the longest side, clean alpha cutout, no baked-in white square).
- **Quick Update Options:**
  - **Option A (Fast — Owner CMS):** Upload `.png` / `.webp` / `.avif` directly inside `/admin` -> edit product -> adjust live visual calibration sliders (`scale`, `rotate`, `offsetX`, `offsetY`, shadow).
  - **Option B (Multi-resolution AVIF + WebP Pipeline):** Drop the transparent master PNG into `assets/masters/products/`, add/update the SKU filename in `PRODUCT_IMAGE_MAP` inside `data/build-assets.mjs`, and run:
    ```bash
    cd data && node build-assets.mjs
    ```
    This generates `480`, `900`, and `master` responsive `.avif`, `.webp`, and `.png` files automatically.

---

## 2. Replacing the Branded Plate or Coffee Cup
- Replace `assets/masters/kukotava-plate-original.png` or `assets/masters/kukotava-cup-original.png` and re-run `cd data && node build-assets.mjs`.
- Note: If the porcelain cup photograph angle or rim height changes, adjust `.cup-liquid-aperture` bounds in `frontend/src/styles/global.css` (`left`, `top`, `width`, `height`) and the rim-curve scan window in `data/build-assets.mjs` -> `buildCupAssets()`, then visually inspect `cup-front-rim-1024.png`.

---

## 3. Replacing 4K Desktop & Portrait Mobile Backgrounds
Environmental surfaces must preserve generous negative space matching the split layout:
- **Desktop `#desserts`:** `3840 × 2160` landscape (`hero-marble-desktop-*`), clear stone surface on the left (`x: 15%–52%`) for the plate and calm bright tone on the right (`x: 56%–92%`) for dark charcoal text.
- **Mobile `#desserts`:** `2160 × 3840` dedicated portrait (`hero-marble-mobile-*`), top `48%` balanced for the centered porcelain plate, calm warm lower half behind vertical typography.
- **Desktop `#drinks`:** `3840 × 2160` landscape (`drinks-walnut-desktop-*`), deep walnut tone (`#2D1E14–#533928`) providing `>= 7:1` contrast behind ivory text on the left and warm lighting behind the cup on the right.
- **Mobile `#drinks`:** `2160 × 3840` dedicated portrait (`drinks-walnut-mobile-*`).

Place custom master PNGs into `assets/backgrounds/` and export `1280/1920/3840` (desktop) and `640/1080/2160` (mobile) `.webp` and `.avif` files into `frontend/public/media/backgrounds/`.
