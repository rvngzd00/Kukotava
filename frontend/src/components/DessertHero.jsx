import { useMemo, useState } from "react";
import { useCarousel } from "../hooks/useCarousel";
import { DessertCarousel } from "./DessertCarousel";
import { StatusState } from "./StatusState";

export function DessertHero({
  isHydrating = false,
  heroDesserts,
  catalogDesserts,
  categories,
  initialHeroIndex,
  settings,
  t,
  pickField,
  pickSetting,
  reducedMotion,
}) {
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const carousel = useCarousel({
    items: heroDesserts,
    initialIndex: initialHeroIndex,
    reducedMotion,
    transitionMs: 440,
  });

  const dessertCategories = useMemo(
    () => categories.filter((c) => c.kind === "dessert" && (c.productCount ?? 1) > 0),
    [categories]
  );

  const visibleCatalogItems = useMemo(() => {
    if (selectedCategory === "all") return catalogDesserts;
    return catalogDesserts.filter((p) => p.categoryId === selectedCategory);
  }, [catalogDesserts, selectedCategory]);

  function handleServeFromCatalog(item) {
    const served = carousel.selectById(item.id);
    if (served) {
      document.getElementById("desserts")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    }
  }

  return (
    <section id="desserts" className="environmental-section dessert-hero" aria-label={t.nav.desserts}>
      <div className="environmental-bg" aria-hidden="true">
        <picture>
          <source
            media="(max-width: 899px)"
            srcSet="/media/backgrounds/hero-marble-mobile-640.avif 640w, /media/backgrounds/hero-marble-mobile-1080.avif 1080w, /media/backgrounds/hero-marble-mobile-2160.avif 2160w"
            sizes="100vw"
            type="image/avif"
          />
          <source
            media="(max-width: 899px)"
            srcSet="/media/backgrounds/hero-marble-mobile-640.webp 640w, /media/backgrounds/hero-marble-mobile-1080.webp 1080w, /media/backgrounds/hero-marble-mobile-2160.webp 2160w"
            sizes="100vw"
            type="image/webp"
          />
          <source
            media="(min-width: 900px)"
            srcSet="/media/backgrounds/hero-marble-desktop-1280.avif 1280w, /media/backgrounds/hero-marble-desktop-1920.avif 1920w, /media/backgrounds/hero-marble-desktop-3840.avif 3840w"
            sizes="100vw"
            type="image/avif"
          />
          <source
            media="(min-width: 900px)"
            srcSet="/media/backgrounds/hero-marble-desktop-1280.webp 1280w, /media/backgrounds/hero-marble-desktop-1920.webp 1920w, /media/backgrounds/hero-marble-desktop-3840.webp 3840w"
            sizes="100vw"
            type="image/webp"
          />
          <img
            src="/media/backgrounds/hero-marble-desktop-1920.webp"
            alt=""
            decoding="async"
            fetchPriority="high"
          />
        </picture>
      </div>

      <div className="container">
        <p className="eyebrow" style={{ marginBottom: "0.75rem" }}>
          {pickSetting(settings, "hero_eyebrow") || "Kūkotava · Kopš 2009. gada"}
        </p>

        {!isHydrating && heroDesserts.length === 0 ? (
          <StatusState variant="inline" title={t.hero.emptyTitle} body={t.hero.emptyBody} />
        ) : (
          <DessertCarousel
            isHydrating={isHydrating}
            desserts={heroDesserts}
            carousel={carousel}
            t={t}
            pickField={pickField}
            catalogOpen={catalogOpen}
            onToggleCatalog={() => setCatalogOpen((o) => !o)}
          />
        )}

        {catalogOpen ? (
          <div className="full-catalog-band" aria-label={t.hero.catalogToggleOpen}>
            <div className="category-filter-row" role="tablist" aria-label={t.hero.allCategories}>
              <button
                type="button"
                role="tab"
                className={`category-filter-btn ${selectedCategory === "all" ? "is-active" : ""}`}
                aria-selected={selectedCategory === "all"}
                onClick={() => setSelectedCategory("all")}
              >
                {t.hero.allCategories}
              </button>
              {dessertCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  className={`category-filter-btn ${selectedCategory === cat.id ? "is-active" : ""}`}
                  aria-selected={selectedCategory === cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {pickField(cat, "name")}
                </button>
              ))}
            </div>

            <div className="catalog-ledger-list">
              {visibleCatalogItems.map((item) => {
                const isPlatable = heroDesserts.some((h) => h.id === item.id);
                const itemImg = item.imageSlug
                  ? `/media/products/${item.imageSlug}-480.webp`
                  : item.imageUrlCustom || null;
                const statusLabel =
                  item.availabilityStatus === "sold_out"
                    ? t.hero.statusSoldOut
                    : item.availabilityStatus === "unconfirmed"
                      ? t.hero.statusUnconfirmed
                      : t.hero.statusListed;

                return (
                  <article key={item.id} className="catalog-ledger-item">
                    <div className="catalog-thumb">
                      {itemImg ? (
                        <img src={itemImg} alt={pickField(item, "name")} loading="lazy" />
                      ) : (
                        <span style={{ fontFamily: "var(--font-editorial)", fontSize: "1.1rem", color: "var(--color-antique-brass)" }}>
                          K
                        </span>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", alignItems: "baseline" }}>
                        <strong style={{ fontFamily: "var(--font-editorial)", fontSize: "1.2rem" }}>
                          {pickField(item, "name")}
                        </strong>
                        <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>
                          {item.priceEur !== null ? `€${item.priceEur.toFixed(2)}` : t.drinks.cafePricing}
                        </span>
                      </div>
                      <p style={{ margin: "0.2rem 0 0.35rem", fontSize: "0.85rem", color: "var(--color-ink-muted)" }}>
                        {pickField(item, "shortDescription") || statusLabel}
                      </p>
                      <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap", fontSize: "0.75rem" }}>
                        <span style={{ color: "var(--color-ink-muted)" }}>{statusLabel}</span>
                        {!itemImg ? <span style={{ color: "var(--color-natural-walnut)" }}>· {t.hero.missingPhotoLabel}</span> : null}
                        {isPlatable ? (
                          <button
                            type="button"
                            className="hairline-action-btn"
                            style={{ minHeight: "32px", fontSize: "0.72rem" }}
                            onClick={() => handleServeFromCatalog(item)}
                          >
                            {t.hero.putOnPlate}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
