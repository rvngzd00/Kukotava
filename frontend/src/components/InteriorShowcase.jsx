import { useScrollReveal } from "../hooks/useScrollReveal";

export function InteriorShowcase({ t, reducedMotion }) {
  const { ref, visible } = useScrollReveal(reducedMotion);

  return (
    <section id="atmosphere" className="atmosphere-section" aria-labelledby="atmosphere-heading">
      <div ref={ref} className={`container reveal-block ${visible ? "is-visible" : ""}`}>
        <div className="section-intro-row">
          <p className="eyebrow">{t.atmosphere.eyebrow}</p>
          <h2 id="atmosphere-heading" className="editorial-heading" style={{ fontSize: "var(--text-title-section)" }}>
            {t.atmosphere.heading}
          </h2>
          <p style={{ margin: 0, color: "var(--color-ink-muted)" }}>{t.atmosphere.lead}</p>
        </div>

        <div className="atmosphere-editorial-grid">
          <article className="showcase-primary-card">
            <picture>
              <source
                srcSet="/media/prototypes/proto-pastry-collection-900.avif 900w, /media/prototypes/proto-pastry-collection-master.avif 1536w"
                sizes="(max-width: 859px) 92vw, 760px"
                type="image/avif"
              />
              <source
                srcSet="/media/prototypes/proto-pastry-collection-900.webp 900w, /media/prototypes/proto-pastry-collection-master.webp 1536w"
                sizes="(max-width: 859px) 92vw, 760px"
                type="image/webp"
              />
              <img
                src="/media/prototypes/proto-pastry-collection-900.png"
                alt={t.atmosphere.showcaseTitle}
                loading="lazy"
                style={{ width: "100%", height: "auto", objectFit: "contain" }}
              />
            </picture>
            <div>
              <h3 className="editorial-heading" style={{ fontSize: "1.65rem", marginBottom: "0.35rem" }}>
                {t.atmosphere.showcaseTitle}
              </h3>
              <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--color-ink-muted)" }}>
                {t.atmosphere.showcaseBody}
              </p>
            </div>
          </article>

          <div className="showcase-side-stack">
            <article className="showcase-detail-card">
              <div style={{ display: "flex", justifyContent: "center", paddingBlock: "0.75rem" }}>
                <picture>
                  <source srcSet="/media/brand/plate-clean-560.avif" type="image/avif" />
                  <source srcSet="/media/brand/plate-clean-560.webp" type="image/webp" />
                  <img
                    src="/media/brand/plate-clean-560.png"
                    alt={t.atmosphere.porcelainTitle}
                    loading="lazy"
                    style={{ width: "190px", height: "190px", objectFit: "contain" }}
                  />
                </picture>
              </div>
              <div>
                <h3 className="editorial-heading" style={{ fontSize: "1.45rem", marginBottom: "0.35rem" }}>
                  {t.atmosphere.porcelainTitle}
                </h3>
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--color-ink-muted)" }}>
                  {t.atmosphere.porcelainBody}
                </p>
              </div>
            </article>

            <article className="showcase-detail-card is-architectural">
              <p className="eyebrow" style={{ color: "var(--color-champagne-beige)", marginBottom: "0.25rem" }}>
                Tērbatas iela 12-1 · LV-1050
              </p>
              <div style={{ paddingBlock: "1.1rem", borderBlock: "1px solid rgba(249, 247, 242, 0.16)" }}>
                <p style={{ margin: "0 0 0.5rem", fontFamily: "var(--font-editorial)", fontSize: "1.45rem" }}>
                  {t.atmosphere.frameTitle}
                </p>
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--color-ink-on-dark-muted)" }}>
                  {t.atmosphere.frameBody}
                </p>
              </div>
              <span style={{ fontSize: "var(--text-xs)", letterSpacing: "0.1em", color: "var(--color-champagne-beige)" }}>
                {t.atmosphere.awaitingPhoto}
              </span>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
