import { useCarousel } from "../hooks/useCarousel";
import { usePointerSwipe } from "../hooks/usePointerSwipe";
import { BrandedCup } from "./BrandedCup";
import { CarouselControls } from "./CarouselControls";

export function BeverageCarousel({ beverages, t, pickField, reducedMotion }) {
  const { activeIndex, currentItem, isTransitioning, next, prev, goTo } = useCarousel({
    items: beverages,
    initialIndex: 0,
    reducedMotion,
    transitionMs: 360,
  });

  const { swipeHandlers } = usePointerSwipe({
    onSwipeLeft: next,
    onSwipeRight: prev,
    enabled: beverages.length > 1,
  });

  if (!currentItem) return null;

  const title = pickField(currentItem, "name");
  const description = pickField(currentItem, "shortDescription");
  const vesselLabel = currentItem.vesselType === "bottle" ? t.drinks.vesselBottle : t.drinks.vesselCup;
  const tempBadge = currentItem.isHot ? t.drinks.hotDrinkBadge : t.drinks.coldDrinkBadge;

  function handleKeyDown(e) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  }

  return (
    <div
      className="beverage-grid is-dark-theme"
      role="region"
      aria-roledescription="carousel"
      aria-label={t.nav.drinks}
      onKeyDown={handleKeyDown}
    >
      <div className="editorial-info-panel">
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {title}
          {currentItem.priceEur !== null ? ` — €${currentItem.priceEur.toFixed(2)}` : ""}
        </div>

        <p className="eyebrow" style={{ color: "var(--color-champagne-beige)" }}>
          {t.drinks.eyebrow}
        </p>
        <h2 className="product-title">{title}</h2>
        {description ? <p className="product-description">{description}</p> : null}

        <div className="price-row">
          {currentItem.priceEur !== null ? (
            <span className="price-value">€{currentItem.priceEur.toFixed(2)}</span>
          ) : (
            <span className="price-value" style={{ fontSize: "var(--text-lg)" }}>
              {t.drinks.cafePricing}
            </span>
          )}
          <span className="meta-pill">{tempBadge}</span>
          <span className="meta-pill">{vesselLabel}</span>
        </div>

        <CarouselControls
          total={beverages.length}
          activeIndex={activeIndex}
          onPrev={prev}
          onNext={next}
          onGoTo={goTo}
          prevLabel={t.drinks.prevLabel}
          nextLabel={t.drinks.nextLabel}
        />
      </div>

      <div
        className="beverage-stage-col"
        tabIndex={0}
        aria-label={`${title} — ${t.hero.swipeHint}`}
        {...swipeHandlers}
      >
        <BrandedCup
          beverage={currentItem}
          isTransitioning={isTransitioning}
          reducedMotion={reducedMotion}
          t={t}
          pickField={pickField}
        />
      </div>
    </div>
  );
}
