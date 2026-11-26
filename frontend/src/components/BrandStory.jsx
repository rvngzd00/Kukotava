import { useScrollReveal } from "../hooks/useScrollReveal";

export function BrandStory({ settings, t, pickSetting, reducedMotion }) {
  const { ref, visible } = useScrollReveal(reducedMotion);

  return (
    <section id="about" className="story-section" aria-labelledby="about-heading">
      <div ref={ref} className={`container reveal-block ${visible ? "is-visible" : ""}`}>
        <div className="kukotava-frame">
          <div className="kukotava-frame-inner story-split">
            <div>
              <p className="eyebrow">{t.about.eyebrow}</p>
              <h2 id="about-heading" className="editorial-heading" style={{ fontSize: "var(--text-title-section)", marginBottom: "1.2rem" }}>
                {pickSetting(settings, "story_title")}
              </h2>
              <p style={{ margin: "0 0 1rem", maxWidth: "56ch" }}>
                {pickSetting(settings, "story_body")}
              </p>
              <p style={{ margin: "0 0 1.4rem", color: "var(--color-ink-muted)", maxWidth: "56ch" }}>
                {pickSetting(settings, "story_secondary")}
              </p>
              <span className="meta-pill">{t.about.badge}</span>
            </div>

            <div className="pillars-list">
              {t.about.pillars.map((pillar) => (
                <div key={pillar.title} className="pillar-item">
                  <h3>{pillar.title}</h3>
                  <p>{pillar.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
