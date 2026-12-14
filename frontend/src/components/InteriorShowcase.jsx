export function InteriorShowcase({ t }) {
  return (
    <section id="atmosphere" className="salon" aria-labelledby="salon-heading">
      <figure>
        <img src="/media/table/table900.webp" srcSet="/media/table/table480.webp 480w, /media/table/table900.webp 900w"
          sizes="(max-width: 700px) 90vw, 43vw" width="900" height="1200"
          loading="lazy" decoding="async" alt={t.atmosphere.showcaseTitle} />
      </figure>
      <div>
        <p className="eyebrow">{t.atmosphere.eyebrow}</p>
        <h2 id="salon-heading">{t.atmosphere.heading}</h2>
        <p className="description">{t.atmosphere.lead}</p>
        <a className="visit-link" href="#location">{t.location.eyebrow} ↓</a>
      </div>
    </section>
  );
}
