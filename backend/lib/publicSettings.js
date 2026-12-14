// New internal settings must not automatically become public API fields.
const fields = new Set([
  "brand_name", "established_year", "legal_entity", "contact_phone", "contact_email",
  "website_url", "facebook_url", "instagram_url", "wolt_url",
  ...["tagline", "hero_eyebrow", "story_title", "story_body", "story_secondary", "privacy_notice"]
    .flatMap(key => ["lv", "en", "ru"].map(locale => key + "_" + locale)),
]);

export function publicSettings(settings) {
  return Object.fromEntries(Object.entries(settings).filter(([key]) => fields.has(key)));
}
