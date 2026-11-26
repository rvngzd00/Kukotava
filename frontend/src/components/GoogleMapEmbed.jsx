import { useState } from "react";

export function GoogleMapEmbed({ branch, t }) {
  const [mapLoaded, setMapLoaded] = useState(false);

  if (!branch) return null;

  return (
    <div className="map-frame-box">
      {mapLoaded ? (
        <iframe
          className="map-iframe"
          title={branch.name}
          src={branch.mapsEmbedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="map-consent-card">
          <p className="eyebrow" style={{ marginBottom: 0 }}>{branch.city}</p>
          <p style={{ margin: 0, fontFamily: "var(--font-editorial)", fontSize: "1.55rem" }}>
            {branch.addressLine}
          </p>
          <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--color-ink-muted)" }}>
            {t.location.mapConsentNote}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", justifyContent: "center" }}>
            <button
              type="button"
              className="primary-editorial-btn"
              onClick={() => setMapLoaded(true)}
            >
              {t.location.loadMap}
            </button>
            <a
              href={branch.mapsDirectionsUrl}
              target="_blank"
              rel="noreferrer"
              className="hairline-action-btn"
            >
              {t.location.mapFallback}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
