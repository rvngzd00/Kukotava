import { useState } from "react";
import { CarouselControls } from "./CarouselControls";

export function ProductDetails({
  product,
  t,
  pickField,
  total,
  activeIndex,
  onPrev,
  onNext,
  onGoTo,
  catalogOpen,
  onToggleCatalog,
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  if (!product) return null;

  const categoryName = pickField(product, "categoryName");
  const title = pickField(product, "name");
  const description = pickField(product, "shortDescription");
  const ingredients = pickField(product, "ingredients");
  const allergens = pickField(product, "allergens");

  const statusText =
    product.availabilityStatus === "sold_out"
      ? t.hero.statusSoldOut
      : product.availabilityStatus === "unconfirmed"
        ? t.hero.statusUnconfirmed
        : t.hero.statusListed;

  return (
    <div className="editorial-info-panel">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {title}
        {product.priceEur !== null ? ` — €${product.priceEur.toFixed(2)}` : ""}
      </div>

      <p className="eyebrow">{categoryName}</p>
      <h1 className="product-title">{title}</h1>

      {description ? <p className="product-description">{description}</p> : null}

      <div className="price-row">
        {product.priceEur !== null ? (
          <span className="price-value">€{product.priceEur.toFixed(2)}</span>
        ) : (
          <span className="price-value" style={{ fontSize: "var(--text-lg)" }}>
            {t.drinks.cafePricing}
          </span>
        )}
        <span className="meta-pill">{statusText}</span>
        {product.isPrototypeAsset ? (
          <span className="meta-pill is-prototype">{t.hero.prototypeNote}</span>
        ) : null}
      </div>

      <CarouselControls
        total={total}
        activeIndex={activeIndex}
        onPrev={onPrev}
        onNext={onNext}
        onGoTo={onGoTo}
        prevLabel={t.hero.prevLabel}
        nextLabel={t.hero.nextLabel}
      />

      <div className="hero-action-links">
        <button
          type="button"
          className="hairline-action-btn"
          aria-expanded={detailsOpen}
          onClick={() => setDetailsOpen((o) => !o)}
        >
          {detailsOpen ? t.hero.detailsHide : t.hero.detailsShow}
        </button>

        <button
          type="button"
          className="hairline-action-btn"
          aria-expanded={catalogOpen}
          onClick={onToggleCatalog}
        >
          {catalogOpen ? t.hero.catalogToggleClose : t.hero.catalogToggleOpen}
        </button>
      </div>

      {detailsOpen ? (
        <div className="details-drawer">
          <dl className="details-grid">
            <div>
              <dt>{t.hero.availability}</dt>
              <dd>{statusText}</dd>
            </div>
            {product.weightG ? (
              <div>
                <dt>{t.hero.weight}</dt>
                <dd>{product.weightG} g</dd>
              </div>
            ) : null}
            {product.diameterCm ? (
              <div>
                <dt>{t.hero.diameter}</dt>
                <dd>{product.diameterCm} cm</dd>
              </div>
            ) : null}
            {product.servings ? (
              <div>
                <dt>{t.hero.servings}</dt>
                <dd>{product.servings}</dd>
              </div>
            ) : null}
            <div>
              <dt>{t.hero.ingredients}</dt>
              <dd>{ingredients || t.hero.unverifiedField}</dd>
            </div>
            <div>
              <dt>{t.hero.allergens}</dt>
              <dd>{allergens || t.hero.unverifiedField}</dd>
            </div>
          </dl>
        </div>
      ) : null}
    </div>
  );
}
