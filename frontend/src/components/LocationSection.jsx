import { useState } from "react";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { GoogleMapEmbed } from "./GoogleMapEmbed";

export function LocationSection({ branches, settings, t, pickField, reducedMotion }) {
  const { ref, visible } = useScrollReveal(reducedMotion);
  const [selectedId, setSelectedId] = useState(null);

  const activeBranch =
    branches.find((b) => b.id === selectedId) || branches[0] || null;

  if (!activeBranch) return null;

  const hours = pickField(activeBranch, "hours");
  const phone = activeBranch.phone || settings.contact_phone;
  const email = activeBranch.email || settings.contact_email;

  return (
    <section id="location" className="location-section" aria-labelledby="location-heading">
      <div ref={ref} className={`container reveal-block ${visible ? "is-visible" : ""}`}>
        <div className="location-grid">
          <div>
            <p className="eyebrow">{t.location.eyebrow}</p>
            <h2 id="location-heading" className="editorial-heading" style={{ fontSize: "var(--text-title-section)" }}>
              {t.location.heading}
            </h2>

            {branches.length > 1 ? (
              <div className="category-filter-row" style={{ marginTop: "1.1rem", marginBottom: 0 }} role="group" aria-label={t.location.branchLabel}>
                {branches.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    className={`category-filter-btn ${b.id === activeBranch.id ? "is-active" : ""}`}
                    onClick={() => setSelectedId(b.id)}
                  >
                    {b.addressLine}
                  </button>
                ))}
              </div>
            ) : null}

            <dl className="location-meta-list">
              <div>
                <dt>{t.location.addressLabel}</dt>
                <dd>
                  {activeBranch.addressLine}, {activeBranch.postalCode ? `${activeBranch.postalCode}, ` : ""}{activeBranch.city}
                </dd>
              </div>
              <div>
                <dt>{t.location.hoursLabel}</dt>
                <dd>{hours}</dd>
              </div>
              {phone ? (
                <div>
                  <dt>{t.location.phoneLabel}</dt>
                  <dd>
                    <a href={`tel:${phone.replace(/\s+/g, "")}`} style={{ textDecoration: "underline" }}>
                      {phone}
                    </a>
                  </dd>
                </div>
              ) : null}
              {email ? (
                <div>
                  <dt>{t.location.emailLabel}</dt>
                  <dd>
                    <a href={`mailto:${email}`} style={{ textDecoration: "underline" }}>
                      {email}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>

            <a
              href={activeBranch.mapsDirectionsUrl}
              target="_blank"
              rel="noreferrer"
              className="primary-editorial-btn"
            >
              {t.location.directions}
            </a>
          </div>

          <GoogleMapEmbed key={activeBranch.id} branch={activeBranch} t={t} />
        </div>
      </div>
    </section>
  );
}
