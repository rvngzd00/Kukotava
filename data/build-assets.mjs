import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const SOURCES = path.join(ROOT, "assets");
const MEDIA = path.join(ROOT, "frontend/public/media");
for (const dir of ["brand", "products", "prototypes", "table"]) {
  fs.mkdirSync(path.join(MEDIA, dir), { recursive: true });
}

// Keep only the sizes used by the site, CMS previews or public API.
const modern = ["avif", "webp"];
const fallback = [...modern, "png"];
const cupSizes = { 640: modern, 1024: fallback, master: modern };
const productSizes = { 480: modern, 900: fallback, master: fallback };
const angleSizes = { 480: modern, 900: modern, master: modern };
const encoders = {
  png: { compressionLevel: 9, palette: false },
  webp: { quality: 82, alphaQuality: 92, effort: 5 },
  avif: { quality: 60, effort: 4 },
};

async function variants(input, base, sizes) {
  const widths = {};
  for (const [label, formats] of Object.entries(sizes)) {
    const image = sharp(input);
    if (label !== "master") image.resize({ width: Number(label), withoutEnlargement: true });
    for (const format of formats) {
      const file = path.join(MEDIA, base + "-" + label + "." + format);
      const { width } = await image.clone().toFormat(format, encoders[format]).toFile(file);
      if (!Object.values(widths).includes(width)) widths[label] = width;
    }
  }
  return widths;
}

// 1. Extract circular clean porcelain plate from kukotava-plate-original.png
async function buildPlateAsset() {
  const src = path.join(SOURCES, "brand", "kukotava-plate-original.png");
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

  await variants(cropped, "brand/plate-clean", { 560: ["png", "webp"], 960: ["png"] });
  const faviconBuf = await sharp(cropped).resize({ width: 64, height: 64 }).png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(path.join(MEDIA, "brand", "plate-favicon-64.png"), faviconBuf);
  console.log("Built clean transparent plate asset (centered 1172x1172) and 64px favicon");
}

// 2. Build cup-base and pixel-matched cup-front-rim overlay from kukotava-cup-original.png
async function buildCupAssets() {
  const src = path.join(SOURCES, "brand", "kukotava-cup-original.png");
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;

  // Write cup-base responsive files cleanly
  const basePng = await sharp(src).png().toBuffer();
  await variants(basePng, "brand/cup-base", cupSizes);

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
  await variants(overlayPng, "brand/cup-front-rim", cupSizes);
  console.log("Built cup-base and cup-front-rim overlay");
}

// 3. Official logo derivatives
async function buildLogoAssets() {
  const src = path.join(SOURCES, "brand", "kukotava-logo-official.png");
  const buf = await sharp(src).ensureAlpha().png().toBuffer();
  await variants(buf, "brand/logo-official", { 480: ["webp"], 960: ["png"] });
  console.log("Built official logo derivatives");
}

// Trim transparent margins and leave a narrow gutter around the food.
async function trimCutout(filePath) {
  const source = sharp(filePath);
  const metadata = await source.metadata();
  if (!metadata.hasAlpha) return source.png().toBuffer();

  const { data, info } = await source.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const rowCounts = new Uint32Array(info.height);
  const colCounts = new Uint32Array(info.width);
  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const alpha = data[(y * info.width + x) * info.channels + 3];
      if (alpha < 16) continue;
      rowCounts[y] += 1;
      colCounts[x] += 1;
    }
  }

  // A single stray alpha speck at an edge must not expand the crop. Requiring
  // two meaningful pixels per scanline removes isolated noise while retaining
  // thin decoration and antialiased product edges.
  const top = rowCounts.findIndex((count) => count >= 2);
  const bottom = rowCounts.length - 1 - [...rowCounts].reverse().findIndex((count) => count >= 2);
  const left = colCounts.findIndex((count) => count >= 2);
  const right = colCounts.length - 1 - [...colCounts].reverse().findIndex((count) => count >= 2);
  if (top < 0 || bottom < top || left < 0 || right < left) {
    return source.png().toBuffer();
  }

  const width = right - left + 1;
  const height = bottom - top + 1;
  const padX = Math.max(2, Math.round(width * 0.04));
  const padY = Math.max(2, Math.round(height * 0.04));
  const cropLeft = Math.max(0, left - padX);
  const cropTop = Math.max(0, top - padY);
  const cropWidth = Math.min(info.width - cropLeft, width + padX * 2);
  const cropHeight = Math.min(info.height - cropTop, height + padY * 2);
  const cropped = await sharp(filePath).extract({
    left: cropLeft,
    top: cropTop,
    width: cropWidth,
    height: cropHeight,
  }).png().toBuffer();
  return cropped;
}

async function buildProducts() {
  const manifest = {};
  const products = path.join(SOURCES, "products");
  for (const name of fs.readdirSync(products).sort()) {
    if (!/^kuk-\d{3}(-angle)?\.png$/.test(name)) continue;
    const slug = path.basename(name, ".png");
    const file = path.join(products, name);
    if (slug.endsWith("-angle")) {
      await variants(file, "products/" + slug, angleSizes);
      continue;
    }
    const cutout = await trimCutout(file);
    manifest[slug] = await variants(cutout, "products/" + slug, productSizes);
    await sharp(cutout).resize(180, 160, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 }).toFile(path.join(MEDIA, "table", slug + ".webp"));
  }
  fs.writeFileSync(path.join(ROOT, "frontend/src/data/cutouts.json"), JSON.stringify(manifest, null, 2) + "\n");
}

async function buildPrototypes() {
  const prototypes = path.join(SOURCES, "prototypes");
  for (const name of fs.readdirSync(prototypes).sort()) {
    if (!name.endsWith(".png")) continue;
    const cutout = await trimCutout(path.join(prototypes, name));
    await variants(cutout, "prototypes/" + path.basename(name, ".png"), { 900: ["webp"] });
  }
}

await buildPlateAsset();
await buildCupAssets();
await buildLogoAssets();
await buildProducts();
await buildPrototypes();
for (const width of [480, 900]) {
  await sharp(path.join(SOURCES, "table.jpg")).rotate().resize(width)
    .webp({ quality: 84 }).toFile(path.join(MEDIA, "table", "table" + width + ".webp"));
}
