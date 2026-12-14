export function BrandStory({ t, settings, pickSetting }) {
  return (
    <section id="about" className="story" aria-labelledby="story-heading">
      <p className="eyebrow">{t.about.eyebrow}</p>
      <h2 id="story-heading">{pickSetting(settings, "story_title") || t.about.badge}</h2>
      <p className="description">{pickSetting(settings, "story_body") || t.about.pillars[2].text}</p>
      {pickSetting(settings, "story_secondary") && <p className="description">{pickSetting(settings, "story_secondary")}</p>}
    </section>
  );
}
