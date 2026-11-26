export function BrandedCup({ beverage, isTransitioning, reducedMotion, t, pickField }) {
  if (!beverage) return null;

  if (beverage.vesselType === "bottle") {
    const isSparkling = beverage.liquidPreset === "sparkling-water";
    return (
      <div className="bottle-vessel-stage">
        <div className="bottle-pedestal-card">
          <div className={`bottle-silhouette ${isSparkling ? "is-sparkling" : ""}`} aria-hidden="true">
            <span style={{ fontFamily: "var(--font-editorial)", fontSize: "0.85rem" }}>K</span>
          </div>
          <span className="eyebrow" style={{ marginBottom: 0 }}>{t.drinks.vesselBottle}</span>
          <strong style={{ fontFamily: "var(--font-editorial)", fontSize: "1.65rem" }}>
            {pickField(beverage, "name")}
          </strong>
          <span style={{ fontSize: "0.78rem", color: "var(--color-ink-muted)" }}>
            {t.drinks.vesselBottleNote}
          </span>
        </div>
      </div>
    );
  }

  const presetClass = beverage.liquidPreset ? `liquid-${beverage.liquidPreset}` : "liquid-espresso";
  const showSteam = beverage.isHot && !reducedMotion;

  return (
    <div className="cup-stage">
      <div className="cup-ground-shadow" aria-hidden="true" />

      <div className="cup-layer-img">
        <picture>
          <source
            srcSet="/media/brand/cup-base-640.avif 640w, /media/brand/cup-base-1024.avif 1024w, /media/brand/cup-base-master.avif 1536w"
            sizes="(max-width: 767px) 92vw, 640px"
            type="image/avif"
          />
          <source
            srcSet="/media/brand/cup-base-640.webp 640w, /media/brand/cup-base-1024.webp 1024w, /media/brand/cup-base-master.webp 1536w"
            sizes="(max-width: 767px) 92vw, 640px"
            type="image/webp"
          />
          <img
            src="/media/brand/cup-base-1024.png"
            alt={t.drinks.vesselCup}
            width="1024"
            height="683"
            loading="lazy"
          />
        </picture>
      </div>

      {/* Liquid cavity sits physically behind the porcelain front lip */}
      <div className="cup-liquid-aperture" aria-hidden="true">
        <div className={`liquid-fill ${presetClass} ${isTransitioning ? "is-changing" : ""}`} />
      </div>

      <div className="cup-layer-img cup-front-rim-overlay" aria-hidden="true">
        <picture>
          <source
            srcSet="/media/brand/cup-front-rim-640.avif 640w, /media/brand/cup-front-rim-1024.avif 1024w, /media/brand/cup-front-rim-master.avif 1536w"
            sizes="(max-width: 767px) 92vw, 640px"
            type="image/avif"
          />
          <source
            srcSet="/media/brand/cup-front-rim-640.webp 640w, /media/brand/cup-front-rim-1024.webp 1024w, /media/brand/cup-front-rim-master.webp 1536w"
            sizes="(max-width: 767px) 92vw, 640px"
            type="image/webp"
          />
          <img
            src="/media/brand/cup-front-rim-1024.png"
            alt=""
            width="1024"
            height="683"
            loading="lazy"
          />
        </picture>
      </div>

      {showSteam ? (
        <div className="cup-steam-group" aria-hidden="true">
          <span className="steam-wisp" />
          <span className="steam-wisp" />
          <span className="steam-wisp" />
        </div>
      ) : null}
    </div>
  );
}
