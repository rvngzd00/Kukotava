import { useEffect, useState } from "react";
import { SUPPORTED_LANGUAGES } from "../i18n/translations";

export function Navbar({ lang, setLang, t, mobileOpen, onToggleMobile }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "#top", label: t.nav.home },
    { href: "#desserts", label: t.nav.desserts },
    { href: "#drinks", label: t.nav.drinks },
    { href: "#atmosphere", label: t.nav.atmosphere },
    { href: "#about", label: t.nav.about },
    { href: "#location", label: t.nav.location },
    { href: "#contact", label: t.nav.contact },
  ];

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="nav-inner">
        <a href="#top" className="brand-mark-link" aria-label="Kūkotava">
          <picture>
            <source srcSet="/media/brand/logo-official-480.avif 480w, /media/brand/logo-official-960.avif 960w" type="image/avif" />
            <source srcSet="/media/brand/logo-official-480.webp 480w, /media/brand/logo-official-960.webp 960w" type="image/webp" />
            <img
              src="/media/brand/logo-official-480.png"
              alt="Kūkotava kopš 2009"
              className="brand-mark-img"
              width="128"
              height="48"
            />
          </picture>
        </a>

        <nav aria-label="Galvenā navigācija">
          <ul className="nav-desktop-links">
            {links.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-controls">
          <div className="lang-switcher" role="group" aria-label={t.nav.langLabel}>
            {SUPPORTED_LANGUAGES.map((code) => (
              <button
                key={code}
                type="button"
                className={`lang-btn ${lang === code ? "is-active" : ""}`}
                aria-pressed={lang === code}
                onClick={() => setLang(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="hamburger-btn"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? t.nav.menuClose : t.nav.menuOpen}
            onClick={onToggleMobile}
          >
            <span className="hamburger-line" aria-hidden="true" />
            <span className="hamburger-line" aria-hidden="true" />
            <span className="hamburger-line" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
