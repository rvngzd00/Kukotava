import { useEffect, useRef } from "react";
import { SUPPORTED_LANGUAGES } from "../i18n/translations";

export function MobileNavigation({ open, onClose, lang, setLang, t }) {
  const drawerRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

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
    <>
      <div
        className={`mobile-drawer-overlay ${open ? "is-open" : ""}`}
        aria-hidden={!open}
        onClick={onClose}
      />
      <aside
        id="mobile-nav-drawer"
        ref={drawerRef}
        className={`mobile-drawer ${open ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        aria-label={t.nav.menuOpen}
      >
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <img
              src="/media/brand/logo-official-480.webp"
              alt="Kūkotava"
              style={{ height: "34px", width: "auto" }}
            />
            <button
              ref={closeBtnRef}
              type="button"
              className="hamburger-btn"
              aria-label={t.nav.menuClose}
              aria-expanded={open}
              onClick={onClose}
              tabIndex={open ? 0 : -1}
            >
              <span aria-hidden="true" style={{ fontSize: "1.15rem", lineHeight: 1 }}>✕</span>
            </button>
          </div>

          <nav aria-label={t.nav.menuOpen}>
            <ul className="mobile-drawer-nav">
              {links.map((item) => (
                <li key={item.href}>
                  <a href={item.href} onClick={onClose} tabIndex={open ? 0 : -1}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
          <div className="lang-switcher" role="group" aria-label={t.nav.langLabel}>
            {SUPPORTED_LANGUAGES.map((code) => (
              <button
                key={code}
                type="button"
                className={`lang-btn ${lang === code ? "is-active" : ""}`}
                onClick={() => setLang(code)}
                tabIndex={open ? 0 : -1}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
          <span style={{ fontSize: "var(--text-xs)", color: "var(--color-ink-muted)" }}>
            Tērbatas iela 12-1
          </span>
        </div>
      </aside>
    </>
  );
}
