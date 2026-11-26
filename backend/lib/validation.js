function cleanOptString(val, maxLen = 1000) {
  if (val === undefined || val === null) return null;
  const s = String(val).trim();
  if (!s) return null;
  return s.slice(0, maxLen);
}

function cleanNum(val, { min, max, fallback = null, integer = false }) {
  if (val === undefined || val === null || val === "") return fallback;
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  if (min !== undefined && n < min) return fallback;
  if (max !== undefined && n > max) return fallback;
  return integer ? Math.round(n) : n;
}

export function validateProductPayload(body, { isPatch = false } = {}) {
  const errors = [];
  const data = {};

  if (!isPatch || body.nameLv !== undefined) {
    const nameLv = cleanOptString(body.nameLv, 180);
    if (!nameLv) errors.push("Latvian product name (nameLv) is required.");
    else data.name_lv = nameLv;
  }

  if (!isPatch || body.nameEn !== undefined) {
    const nameEn = cleanOptString(body.nameEn, 180);
    if (!nameEn && !isPatch) errors.push("English product name (nameEn) is required.");
    else if (nameEn) data.name_en = nameEn;
  }

  if (body.nameRu !== undefined) data.name_ru = cleanOptString(body.nameRu, 180);

  if (!isPatch || body.categoryId !== undefined) {
    const categoryId = cleanOptString(body.categoryId, 80);
    if (!categoryId) errors.push("Category is required.");
    else data.category_id = categoryId;
  }

  if (!isPatch || body.productType !== undefined) {
    const productType = body.productType === "beverage" ? "beverage" : "dessert";
    if (body.productType !== undefined && body.productType !== "dessert" && body.productType !== "beverage") {
      errors.push("productType must be 'dessert' or 'beverage'.");
    } else {
      data.product_type = productType;
    }
  }

  if (body.shortDescriptionLv !== undefined) data.short_description_lv = cleanOptString(body.shortDescriptionLv, 600);
  if (body.shortDescriptionEn !== undefined) data.short_description_en = cleanOptString(body.shortDescriptionEn, 600);
  if (body.shortDescriptionRu !== undefined) data.short_description_ru = cleanOptString(body.shortDescriptionRu, 600);

  if (body.priceEur !== undefined) {
    if (body.priceEur === null || body.priceEur === "") {
      data.price_eur = null;
    } else {
      const price = Number(body.priceEur);
      if (!Number.isFinite(price) || price < 0 || price > 2000) {
        errors.push("priceEur must be a valid non-negative number up to 2000.");
      } else {
        data.price_eur = Math.round(price * 100) / 100;
      }
    }
  }

  if (body.weightG !== undefined) data.weight_g = cleanNum(body.weightG, { min: 1, max: 50000, integer: true });
  if (body.diameterCm !== undefined) data.diameter_cm = cleanNum(body.diameterCm, { min: 1, max: 120 });
  if (body.servings !== undefined) data.servings = cleanNum(body.servings, { min: 1, max: 200, integer: true });

  if (body.ingredientsLv !== undefined) data.ingredients_lv = cleanOptString(body.ingredientsLv, 1000);
  if (body.ingredientsEn !== undefined) data.ingredients_en = cleanOptString(body.ingredientsEn, 1000);
  if (body.allergensLv !== undefined) data.allergens_lv = cleanOptString(body.allergensLv, 600);
  if (body.allergensEn !== undefined) data.allergens_en = cleanOptString(body.allergensEn, 600);

  if (body.availabilityStatus !== undefined) {
    if (!["listed", "unconfirmed", "sold_out"].includes(body.availabilityStatus)) {
      errors.push("availabilityStatus must be listed, unconfirmed, or sold_out.");
    } else {
      data.availability_status = body.availabilityStatus;
    }
  }

  if (body.isAvailable !== undefined) data.is_available = body.isAvailable ? 1 : 0;
  if (body.isActive !== undefined) data.is_active = body.isActive ? 1 : 0;
  if (body.isPublic !== undefined) data.is_public = body.isPublic ? 1 : 0;
  if (body.isFeatured !== undefined) data.is_featured = body.isFeatured ? 1 : 0;
  if (body.displayOrder !== undefined) data.display_order = cleanNum(body.displayOrder, { min: 0, max: 9999, fallback: 0, integer: true });

  if (body.imageSlug !== undefined) data.image_slug = cleanOptString(body.imageSlug, 120);
  if (body.imageUrlCustom !== undefined) {
    const url = cleanOptString(body.imageUrlCustom, 400);
    if (url && !/^(\/api\/uploads\/|\/media\/)[a-zA-Z0-9_.\-/]+$/.test(url)) {
      errors.push("Invalid custom image path.");
    } else {
      data.image_url_custom = url;
    }
  }
  if (body.isPrototypeAsset !== undefined) data.is_prototype_asset = body.isPrototypeAsset ? 1 : 0;

  if (body.visualConfig && typeof body.visualConfig === "object") {
    const vc = body.visualConfig;
    if (vc.scale !== undefined) data.visual_scale = cleanNum(vc.scale, { min: 0.25, max: 1.25, fallback: 0.6 });
    if (vc.rotate !== undefined) data.visual_rotate = cleanNum(vc.rotate, { min: -180, max: 180, fallback: 0 });
    if (vc.offsetX !== undefined) data.visual_offset_x = cleanNum(vc.offsetX, { min: -35, max: 35, fallback: 0 });
    if (vc.offsetY !== undefined) data.visual_offset_y = cleanNum(vc.offsetY, { min: -35, max: 35, fallback: 4 });
    if (vc.shadowIntensity !== undefined) data.shadow_intensity = cleanNum(vc.shadowIntensity, { min: 0, max: 0.85, fallback: 0.35 });
    if (vc.shadowOffsetX !== undefined) data.shadow_offset_x = cleanNum(vc.shadowOffsetX, { min: -40, max: 40, fallback: 8 });
    if (vc.shadowOffsetY !== undefined) data.shadow_offset_y = cleanNum(vc.shadowOffsetY, { min: -40, max: 40, fallback: 16 });
    if (vc.shadowBlur !== undefined) data.shadow_blur = cleanNum(vc.shadowBlur, { min: 0, max: 60, fallback: 22 });
  }

  if (body.vesselType !== undefined) {
    if (!["plate", "cup", "bottle"].includes(body.vesselType)) {
      errors.push("vesselType must be plate, cup, or bottle.");
    } else {
      data.vessel_type = body.vesselType;
    }
  }
  if (body.liquidPreset !== undefined) data.liquid_preset = cleanOptString(body.liquidPreset, 60);
  if (body.isHot !== undefined) data.is_hot = body.isHot ? 1 : 0;
  if (body.sourceNote !== undefined) data.source_note = cleanOptString(body.sourceNote, 600);

  return { errors, data };
}

export function validateCategoryPayload(body, { isPatch = false } = {}) {
  const errors = [];
  const data = {};

  if (!isPatch || body.nameLv !== undefined) {
    const v = cleanOptString(body.nameLv, 120);
    if (!v) errors.push("nameLv is required.");
    else data.name_lv = v;
  }
  if (!isPatch || body.nameEn !== undefined) {
    const v = cleanOptString(body.nameEn, 120);
    if (!v && !isPatch) errors.push("nameEn is required.");
    else if (v) data.name_en = v;
  }
  if (body.nameRu !== undefined) data.name_ru = cleanOptString(body.nameRu, 120);
  if (!isPatch || body.kind !== undefined) {
    if (body.kind && !["dessert", "beverage"].includes(body.kind)) {
      errors.push("kind must be dessert or beverage.");
    } else if (body.kind) {
      data.kind = body.kind;
    } else if (!isPatch) {
      data.kind = "dessert";
    }
  }
  if (body.displayOrder !== undefined) data.display_order = cleanNum(body.displayOrder, { min: 0, max: 999, fallback: 0, integer: true });
  if (body.isActive !== undefined) data.is_active = body.isActive ? 1 : 0;

  return { errors, data };
}

export function detectImageMagicMime(buffer) {
  if (!buffer || buffer.length < 12) return null;
  // PNG: 89 50 4E 47
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { mime: "image/png", ext: "png" };
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  // WebP: RIFF .... WEBP
  if (buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP") {
    return { mime: "image/webp", ext: "webp" };
  }
  // AVIF: .... ftyp avif
  if (buffer.subarray(4, 12).toString("ascii") === "ftypavif" || buffer.subarray(4, 12).toString("ascii") === "ftypavis") {
    return { mime: "image/avif", ext: "avif" };
  }
  return null;
}
