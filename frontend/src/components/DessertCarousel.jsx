import { BrandedPlate } from "./BrandedPlate";
import { ProductPresentation } from "./ProductPresentation";
import { ProductDetails } from "./ProductDetails";
import { usePointerSwipe } from "../hooks/usePointerSwipe";
import { useImagePreloader } from "../hooks/useImagePreloader";

export function DessertCarousel({
  isHydrating = false,
  desserts,
  carousel,
  t,
  pickField,
  catalogOpen,
  onToggleCatalog,
}) {
  const { activeIndex, currentItem, outgoingItem, direction, transitionTick, next, prev, goTo } = carousel;

  useImagePreloader(desserts, activeIndex);

  const { dragOffset, swipeHandlers } = usePointerSwipe({
    onSwipeLeft: next,
    onSwipeRight: prev,
    enabled: !isHydrating && desserts.length > 1,
  });

  function handleStageKeyDown(e) {
    if (isHydrating) return;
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
      className="hero-stage-grid"
      role="region"
      aria-roledescription="carousel"
      aria-label={t.nav.desserts}
      aria-busy={isHydrating}
      onKeyDown={handleStageKeyDown}
    >
      <div className="plate-stage-column">
        <div
          className="plate-stage"
          tabIndex={0}
          aria-label={currentItem ? `${pickField(currentItem, "name")} — ${t.hero.swipeHint}` : t.hero.plateTitle}
          {...swipeHandlers}
        >
          <BrandedPlate label={t.hero.plateTitle} />
          {!isHydrating && currentItem ? (
            <ProductPresentation
              currentItem={currentItem}
              outgoingItem={outgoingItem}
              direction={direction}
              transitionTick={transitionTick}
              dragOffset={dragOffset}
              pickField={pickField}
            />
          ) : null}
        </div>
      </div>

      {isHydrating ? (
        <div className="editorial-info-panel" style={{ minHeight: "260px", justifyContent: "center" }}>
          <p className="eyebrow">{t.status.loading}</p>
        </div>
      ) : (
        <ProductDetails
          product={currentItem}
          t={t}
          pickField={pickField}
          total={desserts.length}
          activeIndex={activeIndex}
          onPrev={prev}
          onNext={next}
          onGoTo={goTo}
          catalogOpen={catalogOpen}
          onToggleCatalog={onToggleCatalog}
        />
      )}
    </div>
  );
}
