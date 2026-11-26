import { BeverageCarousel } from "./BeverageCarousel";
import { StatusState } from "./StatusState";

export function BeverageSection({ beverages, t, pickField, reducedMotion }) {
  return (
    <section id="drinks" className="environmental-section beverage-section" aria-label={t.nav.drinks}>
      <div className="environmental-bg" aria-hidden="true">
        <picture>
          <source
            media="(max-width: 899px)"
            srcSet="/media/backgrounds/drinks-walnut-mobile-640.avif 640w, /media/backgrounds/drinks-walnut-mobile-1080.avif 1080w, /media/backgrounds/drinks-walnut-mobile-2160.avif 2160w"
            sizes="100vw"
            type="image/avif"
          />
          <source
            media="(max-width: 899px)"
            srcSet="/media/backgrounds/drinks-walnut-mobile-640.webp 640w, /media/backgrounds/drinks-walnut-mobile-1080.webp 1080w, /media/backgrounds/drinks-walnut-mobile-2160.webp 2160w"
            sizes="100vw"
            type="image/webp"
          />
          <source
            media="(min-width: 900px)"
            srcSet="/media/backgrounds/drinks-walnut-desktop-1280.avif 1280w, /media/backgrounds/drinks-walnut-desktop-1920.avif 1920w, /media/backgrounds/drinks-walnut-desktop-3840.avif 3840w"
            sizes="100vw"
            type="image/avif"
          />
          <source
            media="(min-width: 900px)"
            srcSet="/media/backgrounds/drinks-walnut-desktop-1280.webp 1280w, /media/backgrounds/drinks-walnut-desktop-1920.webp 1920w, /media/backgrounds/drinks-walnut-desktop-3840.webp 3840w"
            sizes="100vw"
            type="image/webp"
          />
          <img
            src="/media/backgrounds/drinks-walnut-desktop-1920.webp"
            alt=""
            loading="lazy"
            decoding="async"
          />
        </picture>
      </div>

      <div className="container">
        {beverages.length === 0 ? (
          <StatusState variant="inline" body={t.drinks.emptyBody} />
        ) : (
          <BeverageCarousel
            beverages={beverages}
            t={t}
            pickField={pickField}
            reducedMotion={reducedMotion}
          />
        )}
      </div>
    </section>
  );
}
