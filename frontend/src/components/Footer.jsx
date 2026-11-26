import { useState } from "react";

export function Footer({ settings, branches, t, pickField, pickSetting }) {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const primaryBranch = branches[0];
  const hours = primaryBranch ? pickField(primaryBranch, "hours") : "";

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer id="contact" className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <img
              src="/media/brand/logo-official-480.webp"
              alt="Kūkotava kopš 2009"
              className="footer-logo"
              loading="lazy"
            />
            <p style={{ margin: "0 0 0.5rem", fontSize: "var(--text-sm)", color: "var(--color-ivory-cream)" }}>
              {pickSetting(settings, "tagline")}
            </p>
            {settings.legal_entity ? (
              <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgba(249, 247, 242, 0.65)" }}>
                {settings.legal_entity}
              </p>
            ) : null}
          </div>

          <div>
            <h3 className="footer-heading">{t.footer.navHeading}</h3>
            <ul className="footer-links">
              <li><a href="#desserts">{t.nav.desserts}</a></li>
              <li><a href="#drinks">{t.nav.drinks}</a></li>
              <li><a href="#atmosphere">{t.nav.atmosphere}</a></li>
              <li><a href="#about">{t.nav.about}</a></li>
              <li><a href="#location">{t.nav.location}</a></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">{t.footer.visitHeading}</h3>
            <ul className="footer-links">
              {primaryBranch ? (
                <li>{primaryBranch.addressLine}, {primaryBranch.city}</li>
              ) : null}
              {hours ? <li>{hours}</li> : null}
              {settings.contact_phone ? (
                <li><a href={`tel:${settings.contact_phone.replace(/\s+/g, "")}`}>{settings.contact_phone}</a></li>
              ) : null}
              {settings.contact_email ? (
                <li><a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a></li>
              ) : null}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">{t.footer.connectHeading}</h3>
            <ul className="footer-links">
              {settings.instagram_url ? (
                <li>
                  <a href={settings.instagram_url} target="_blank" rel="noreferrer">
                    Instagram (@kukotava_cafe) ↗
                  </a>
                </li>
              ) : null}
              {settings.facebook_url ? (
                <li>
                  <a href={settings.facebook_url} target="_blank" rel="noreferrer">
                    Facebook ↗
                  </a>
                </li>
              ) : null}
              {settings.wolt_url ? (
                <li>
                  <a href={settings.wolt_url} target="_blank" rel="noreferrer">
                    Wolt ↗
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © 2009–2026 Kūkotava · {t.footer.copyright}
          </span>
          <div style={{ display: "flex", gap: "1.25rem", alignItems: "center" }}>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              style={{ border: 0, background: "transparent", cursor: "pointer", textDecoration: "underline", color: "inherit" }}
            >
              {t.footer.privacy}
            </button>
            <button
              type="button"
              onClick={scrollToTop}
              style={{ border: "1px solid rgba(249, 247, 242, 0.35)", background: "transparent", padding: "0.4rem 0.85rem", cursor: "pointer", color: "var(--color-porcelain-white)" }}
            >
              {t.footer.backToTop}
            </button>
          </div>
        </div>
      </div>

      {privacyOpen ? (
        <div
          className="privacy-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-modal-title"
          onClick={() => setPrivacyOpen(false)}
        >
          <div
            className="privacy-modal-card"
            style={{ color: "var(--color-charcoal-black)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="privacy-modal-title" className="editorial-heading" style={{ fontSize: "1.65rem", marginBottom: "0.75rem" }}>
              {t.footer.privacy}
            </h2>
            <p style={{ margin: "0 0 1.25rem", color: "var(--color-ink-muted)" }}>
              {pickSetting(settings, "privacy_notice")}
            </p>
            <button type="button" className="primary-editorial-btn" onClick={() => setPrivacyOpen(false)}>
              {t.nav.menuClose}
            </button>
          </div>
        </div>
      ) : null}
    </footer>
  );
}
