import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const MASTERS = path.join(ROOT, "assets", "masters");
const DERIV_BRAND = path.join(ROOT, "assets", "derivatives", "brand");
const DERIV_PRODUCTS = path.join(ROOT, "assets", "derivatives", "products");
const DERIV_PROTOTYPES = path.join(ROOT, "assets", "derivatives", "prototypes");
const BG_DIR = path.join(ROOT, "assets", "backgrounds");
const FRONTEND_MEDIA = path.join(ROOT, "frontend", "public", "media");

for (const dir of [
  DERIV_BRAND,
  DERIV_PRODUCTS,
  DERIV_PROTOTYPES,
  BG_DIR,
  path.join(FRONTEND_MEDIA, "brand"),
  path.join(FRONTEND_MEDIA, "products"),
  path.join(FRONTEND_MEDIA, "prototypes"),
  path.join(FRONTEND_MEDIA, "backgrounds"),
]) {
  fs.mkdirSync(dir, { recursive: true });
}

// Product mapping: CSV SKU -> exact master filename in assets/masters/products/
const PRODUCT_IMAGE_MAP = {
  "KUK-001": "Radial Candied Fruit Panforte Cake-9.png",
  "KUK-002": "Glossy Chocolate Almond Swirl Torte-1.png",
  "KUK-003": "Chocolate Berry Shavings Cake-6.png",
  "KUK-004": "Chocolate Berry Celebration Cake-7.png",
  "KUK-005": "Chocolate Cookie Cheesecake Top View-5.png",
  "KUK-008": "Caramel Brittle Berliner Doughnut-14.png",
  "KUK-009": "Pistachio Raspberry Berliner Doughnut-17.png",
  "KUK-011": "Pistachio Iced \u00c9clair with Gold K Medallion-4.png",
  "KUK-012": "Chocolate \u00c9clair with Golden K Medallion-10.png",
  "KUK-013": "ChatGPT Image Nov 26, 2026, 05_01_29 AM-3.png",
  "KUK-014": "ChatGPT Image Nov 26, 2026, 05_01_32 AM-7.png",
  "KUK-015": "ChatGPT Image Nov 26, 2026, 05_01_30 AM-5.png",
  "KUK-016": "ChatGPT Image Nov 26, 2026, 05_01_31 AM-6.png",
};

const PROTOTYPE_ASSETS = {
  "proto-berry-eclair": "ChatGPT Image Nov 26, 2026, 05_01_30 AM-4.png",
  "proto-cheesecake-slice": "ChatGPT Image Nov 26, 2026, 05_01_33 AM-8.png",
  "proto-raspberry-cake": "ChatGPT Image Nov 26, 2026, 05_01_33 AM-9.png",
  "proto-tiramisu-slice": "ChatGPT Image Nov 26, 2026, 05_01_34 AM-10.png",
  "proto-pastry-collection": "Kukotava Pastry Collection-3.png",
};

async function exportResponsiveVariants(inputBuffer, outBases, widths, options = {}) {
  const { maxDim = null, fit = "inside" } = options;
  const meta = await sharp(inputBuffer).metadata();
  for (const w of widths) {
    const targetW = w === "master" ? meta.width : Math.min(w, meta.width);
    const suffix = w === "master" ? "master" : String(w);
    const pipeline = sharp(inputBuffer).resize({
      width: targetW,
      ...(maxDim ? { height: maxDim } : {}),
      fit,
      withoutEnlargement: true,
    });

    const pngBuf = await pipeline.clone().png({ compressionLevel: 9, palette: false }).toBuffer();
    const webpBuf = await pipeline.clone().webp({ quality: 82, alphaQuality: 92, effort: 5 }).toBuffer();
    const avifBuf = await pipeline.clone().avif({ quality: 60, effort: 4 }).toBuffer();

    for (const base of outBases) {
      fs.writeFileSync(`${base}-${suffix}.png`, pngBuf);
      fs.writeFileSync(`${base}-${suffix}.webp`, webpBuf);
      fs.writeFileSync(`${base}-${suffix}.avif`, avifBuf);
    }
  }
}

// 1. Extract circular clean porcelain plate from kukotava-plate-original.png
async function buildPlateAsset() {
  const src = path.join(MASTERS, "kukotava-plate-original.png");
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;

  // Center measured from pixel rim inspection: left=45, right=1185, top=48, bot=1200
  const cx = 615.0;
  const cy = 624.0;
  const rx = 571.0;
  const ry = 577.0;

  const out = Buffer.from(data);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const dist = Math.hypot(dx, dy);

      if (dist >= 1.003) {
        out[idx + 3] = 0;
      } else if (dist > 0.994) {
        // Smooth anti-aliased edge along outer plate porcelain rim
        const t = (1.003 - dist) / (1.003 - 0.994);
        const smooth = t * t * (3 - 2 * t);
        out[idx + 3] = Math.round(255 * smooth);
      } else {
        out[idx + 3] = 255;
      }
    }
  }

  // Crop strictly square around plate center (cx=615, cy=624) -> half=586 -> 1172x1172 so dessert top:50% left:50% aligns geometrically!
  const half = 586;
  const left = Math.round(cx - half);
  const top = Math.round(cy - half);
  const size = half * 2;

  const cropped = await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left, top, width: size, height: size })
    .png()
    .toBuffer();

  await exportResponsiveVariants(
    cropped,
    [path.join(DERIV_BRAND, "plate-clean"), path.join(FRONTEND_MEDIA, "brand", "plate-clean")],
    [560, 960, "master"]
  );
  const faviconBuf = await sharp(cropped).resize({ width: 64, height: 64 }).png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(path.join(DERIV_BRAND, "plate-favicon-64.png"), faviconBuf);
  fs.writeFileSync(path.join(FRONTEND_MEDIA, "brand", "plate-favicon-64.png"), faviconBuf);
  console.log("Built clean transparent plate asset (centered 1172x1172) and 64px favicon");
}

// 2. Build cup-base and pixel-matched cup-front-rim overlay from kukotava-cup-original.png
async function buildCupAssets() {
  const src = path.join(MASTERS, "kukotava-cup-original.png");
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;

  // Write cup-base responsive files cleanly
  const basePng = await sharp(src).png().toBuffer();
  await exportResponsiveVariants(
    basePng,
    [path.join(DERIV_BRAND, "cup-base"), path.join(FRONTEND_MEDIA, "brand", "cup-base")],
    [640, 1024, "master"]
  );

  // Measure the top of the front black porcelain lip stripe at every column x in 305..1238
  // Along the outer front rim, scan from y=220..365 to locate the lowest continuous black band, then lift 4px to preserve upper lip highlight
  const lipY = new Float64Array(w).fill(h);
  let lastValid = 252;
  for (let x = 305; x <= 1236; x++) {
    // Expected rough parabolic curve from (315,251) -> (768,338) -> (1225,259)
    const norm = (x - 770) / 460;
    const approx = 338 - 87 * (norm * norm);
    const yMin = Math.max(200, Math.floor(approx - 28));
    const yMax = Math.min(370, Math.ceil(approx + 28));
    let foundTop = -1;
    for (let y = yMin; y <= yMax; y++) {
      const i = (y * w + x) * 4;
      const a = data[i + 3];
      const luma = (data[i] + data[i + 1] + data[i + 2]) / 3;
      if (a > 180 && luma < 125) {
        foundTop = y;
        break;
      }
    }
    if (foundTop !== -1) {
      lastValid = foundTop;
      lipY[x] = foundTop - 3.5; // Keep delicate upper ceramic lip bevel above black line
    } else {
      lipY[x] = lastValid - 3.5;
    }
  }

  // Smooth lipY slightly (5-tap box filter) to avoid pixel stair-stepping
  const smoothLip = Float64Array.from(lipY);
  for (let x = 308; x <= 1233; x++) {
    smoothLip[x] = (lipY[x - 2] + lipY[x - 1] + lipY[x] + lipY[x + 1] + lipY[x + 2]) / 5;
  }

  // Build front-rim overlay: transparent above smoothLip[x] inside the bowl x=[308..1234], keeps full cup below + saucer + handle bottom
  const overlay = Buffer.from(data);
  for (let x = 0; x < w; x++) {
    // Handle starts on left outside bowl (x < 306). Bowl cavity is strictly x in [306..1235].
    if (x >= 306 && x <= 1235) {
      const cutY = smoothLip[x];
      for (let y = 0; y < h; y++) {
        if (y < 420) {
          const idx = (y * w + x) * 4;
          if (y < cutY - 2) {
            overlay[idx + 3] = 0;
          } else if (y <= cutY + 1) {
            const t = (y - (cutY - 2)) / 3;
            const origA = overlay[idx + 3];
            overlay[idx + 3] = Math.round(origA * Math.max(0, Math.min(1, t)));
          }
        }
      }
    } else {
      // Keep top-back exterior rim transparent inside overlay so only front cup body/handle/saucer occludes liquid
      for (let y = 0; y < 225; y++) {
        overlay[(y * w + x) * 4 + 3] = 0;
      }
    }
  }

  const overlayPng = await sharp(overlay, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
  await exportResponsiveVariants(
    overlayPng,
    [path.join(DERIV_BRAND, "cup-front-rim"), path.join(FRONTEND_MEDIA, "brand", "cup-front-rim")],
    [640, 1024, "master"]
  );
  console.log("Built cup-base and cup-front-rim overlay");
}

// 3. Official logo derivatives
async function buildLogoAssets() {
  const src = path.join(MASTERS, "kukotava-logo-official.png");
  const buf = await sharp(src).ensureAlpha().png().toBuffer();
  await exportResponsiveVariants(
    buf,
    [path.join(DERIV_BRAND, "logo-official"), path.join(FRONTEND_MEDIA, "brand", "logo-official")],
    [480, 960, "master"]
  );
  console.log("Built official logo derivatives");
}

// 4. Process mapped CSV products + prototype cutouts (trimmed evenly with subtle margin so aspect & center hold true!)
async function trimAndSquareCutout(filePath) {
  // Trim excess empty transparent perimeter, add balanced 4% padding, keep original clean transparent edges intact
  const trimmed = await sharp(filePath)
    .ensureAlpha()
    .trim({ threshold: 2 })
    .toBuffer({ resolveWithObject: true });

  const tw = trimmed.info.width;
  const th = trimmed.info.height;
  const padX = Math.round(tw * 0.04);
  const padY = Math.round(th * 0.04);

  return sharp(trimmed.data)
    .extend({
      top: padY,
      bottom: padY,
      left: padX,
      right: padX,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();
}

async function buildProductAssets() {
  for (const [sku, fileName] of Object.entries(PRODUCT_IMAGE_MAP)) {
    const src = path.join(MASTERS, "products", fileName);
    const cleaned = await trimAndSquareCutout(src);
    await exportResponsiveVariants(
      cleaned,
      [
        path.join(DERIV_PRODUCTS, sku.toLowerCase()),
        path.join(FRONTEND_MEDIA, "products", sku.toLowerCase()),
      ],
      [480, 900, "master"]
    );
  }
  for (const [slug, fileName] of Object.entries(PROTOTYPE_ASSETS)) {
    const src = path.join(MASTERS, "products", fileName);
    const cleaned = slug === "proto-pastry-collection"
      ? await sharp(src).ensureAlpha().png().toBuffer()
      : await trimAndSquareCutout(src);
    await exportResponsiveVariants(
      cleaned,
      [
        path.join(DERIV_PROTOTYPES, slug),
        path.join(FRONTEND_MEDIA, "prototypes", slug),
      ],
      [480, 900, "master"]
    );
  }
  console.log(`Built ${Object.keys(PRODUCT_IMAGE_MAP).length} mapped SKU products and ${Object.keys(PROTOTYPE_ASSETS).length} prototype showcases`);
}

// 5. Synthesize dedicated 4K desktop (3840x2160) & portrait mobile (2160x3840) tabletop & architectural backgrounds
async function generateSurfaceBackground({ width, height, variant }) {
  const isHero = variant === "hero";
  const isMobile = height > width;

  if (isHero) {
    // Warm sunlit Carrara porcelain-cream stone tabletop: smooth low-frequency natural stone clouding
    // + delicate blurred stone veining + architectural chamfered hairline frame.
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="stoneBase" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF7F1"/>
      <stop offset="52%" stop-color="#F1EAE0"/>
      <stop offset="100%" stop-color="#E6DAC8"/>
    </linearGradient>
    <radialGradient id="windowWash" cx="${isMobile ? "50%" : "29%"}" cy="${isMobile ? "29%" : "47%"}" r="${isMobile ? "56%" : "52%"}">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
      <stop offset="55%" stop-color="#FAF6EE" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#EDE4D5" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cornerShade" cx="${isMobile ? "50%" : "78%"}" cy="${isMobile ? "82%" : "86%"}" r="68%">
      <stop offset="0%" stop-color="#DCCCB4" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#DCCCB4" stop-opacity="0"/>
    </radialGradient>
    <filter id="carrara" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="${isMobile ? "0.0014 0.0028" : "0.0012 0.0024"}" numOctaves="5" seed="19" result="cloud"/>
      <feColorMatrix in="cloud" type="matrix" values="
        0 0 0 0 0.72
        0 0 0 0 0.65
        0 0 0 0 0.55
        0 0 0 0.14 0" result="warmCloud"/>
      <feComposite in="warmCloud" in2="SourceGraphic" operator="over"/>
    </filter>
    <filter id="softBlur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="${Math.round(width * 0.008)}"/>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#stoneBase)" filter="url(#carrara)"/>
  <g filter="url(#softBlur)" opacity="0.22" fill="none" stroke="#BBA88C">
    <path d="M-120,${height * 0.22} Q${width * 0.32},${height * 0.36} ${width * 1.06},${height * 0.14}" stroke-width="${width * 0.014}"/>
    <path d="M-80,${height * 0.68} Q${width * 0.44},${height * 0.56} ${width * 1.04},${height * 0.78}" stroke-width="${width * 0.011}"/>
  </g>
  <rect width="${width}" height="${height}" fill="url(#windowWash)"/>
  <rect width="${width}" height="${height}" fill="url(#cornerShade)"/>
  <rect x="${width * 0.022}" y="${height * (isMobile ? 0.022 : 0.036)}" width="${width * 0.956}" height="${height * (isMobile ? 0.956 : 0.928)}" fill="none" stroke="#222120" stroke-opacity="0.08" stroke-width="2"/>
  <rect x="${width * 0.027}" y="${height * (isMobile ? 0.027 : 0.044)}" width="${width * 0.946}" height="${height * (isMobile ? 0.946 : 0.912)}" fill="none" stroke="#A58A4D" stroke-opacity="0.20" stroke-width="1.5"/>
</svg>`;
    return sharp(Buffer.from(svg), { density: 72 }).png({ compressionLevel: 9 }).toBuffer();
  }

  // Interactive Beverage tabletop: rich warm walnut café wood across the whole table with
  // subtle golden-hour café lamp illumination behind the white Kūkotava porcelain cup & saucer.
  const cupCenterX = isMobile ? "50%" : "70%";
  const cupCenterY = isMobile ? "30%" : "48%";
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="walnutBase" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3E2A1D"/>
      <stop offset="50%" stop-color="#533928"/>
      <stop offset="100%" stop-color="#2D1E14"/>
    </linearGradient>
    <radialGradient id="lampWarmth" cx="${cupCenterX}" cy="${cupCenterY}" r="${isMobile ? "46%" : "44%"}">
      <stop offset="0%" stop-color="#A87E52" stop-opacity="0.58"/>
      <stop offset="45%" stop-color="#795B41" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#2D1E14" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="edgeVignette" cx="50%" cy="50%" r="72%">
      <stop offset="58%" stop-color="#1A110B" stop-opacity="0"/>
      <stop offset="100%" stop-color="#140D08" stop-opacity="0.55"/>
    </radialGradient>
    <filter id="walnutGrain" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="${isMobile ? "0.0014 0.024" : "0.0012 0.032"}" numOctaves="4" seed="27" result="grain"/>
      <feColorMatrix in="grain" type="matrix" values="
        0 0 0 0 0.14
        0 0 0 0 0.08
        0 0 0 0 0.04
        0 0 0 0.34 0" result="darkGrain"/>
      <feComposite in="darkGrain" in2="SourceGraphic" operator="over"/>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#walnutBase)" filter="url(#walnutGrain)"/>
  <rect width="${width}" height="${height}" fill="url(#lampWarmth)"/>
  <rect width="${width}" height="${height}" fill="url(#edgeVignette)"/>
  <rect x="${width * 0.022}" y="${height * (isMobile ? 0.022 : 0.036)}" width="${width * 0.956}" height="${height * (isMobile ? 0.956 : 0.928)}" fill="none" stroke="#C9B79C" stroke-opacity="0.16" stroke-width="2"/>
  <rect x="${width * 0.027}" y="${height * (isMobile ? 0.027 : 0.044)}" width="${width * 0.946}" height="${height * (isMobile ? 0.946 : 0.912)}" fill="none" stroke="#A58A4D" stroke-opacity="0.28" stroke-width="1.5"/>
</svg>`;
  return sharp(Buffer.from(svg), { density: 72 }).png({ compressionLevel: 9 }).toBuffer();
}

async function exportBackgroundResponsive(pngBuf, name, widths) {
  fs.writeFileSync(path.join(BG_DIR, `${name}-4k.png`), pngBuf);
  const meta = await sharp(pngBuf).metadata();
  for (const w of widths) {
    const targetW = Math.min(w, meta.width);
    const pipeline = sharp(pngBuf).resize({ width: targetW, withoutEnlargement: true });
    await pipeline.clone().webp({ quality: 84, effort: 5 }).toFile(path.join(BG_DIR, `${name}-${targetW}.webp`));
    await pipeline.clone().avif({ quality: 62, effort: 4 }).toFile(path.join(BG_DIR, `${name}-${targetW}.avif`));
    await pipeline.clone().webp({ quality: 84, effort: 5 }).toFile(path.join(FRONTEND_MEDIA, "backgrounds", `${name}-${targetW}.webp`));
    await pipeline.clone().avif({ quality: 62, effort: 4 }).toFile(path.join(FRONTEND_MEDIA, "backgrounds", `${name}-${targetW}.avif`));
  }
}

async function buildBackgrounds() {
  const heroDesk = await generateSurfaceBackground({ width: 3840, height: 2160, variant: "hero" });
  await exportBackgroundResponsive(heroDesk, "hero-marble-desktop", [1280, 1920, 3840]);

  const heroMob = await generateSurfaceBackground({ width: 2160, height: 3840, variant: "hero" });
  await exportBackgroundResponsive(heroMob, "hero-marble-mobile", [640, 1080, 2160]);

  const drinksDesk = await generateSurfaceBackground({ width: 3840, height: 2160, variant: "drinks" });
  await exportBackgroundResponsive(drinksDesk, "drinks-walnut-desktop", [1280, 1920, 3840]);

  const drinksMob = await generateSurfaceBackground({ width: 2160, height: 3840, variant: "drinks" });
  await exportBackgroundResponsive(drinksMob, "drinks-walnut-mobile", [640, 1080, 2160]);

  console.log("Built 4K desktop & dedicated portrait mobile backgrounds (PNG masters + WebP/AVIF derivatives)");
}

if (!process.argv.includes("--backgrounds-only")) {
  await buildPlateAsset();
  await buildCupAssets();
  await buildLogoAssets();
  await buildProductAssets();
}
await buildBackgrounds();
console.log("ALL ASSET PIPELINE TASKS COMPLETE.");
