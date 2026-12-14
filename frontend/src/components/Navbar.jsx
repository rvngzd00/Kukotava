import { useEffect, useRef, useState } from "react";
import { SUPPORTED_LANGUAGES } from "../i18n/translations";

const sections = ["desserts", "drinks", "atmosphere", "about", "location", "contact"];

export function NavigationLinks({ t, active, onSelect, mobile = false }) {
  return (
    <nav aria-label={t.nav.menuOpen}>
      <ul className={mobile ? "mobile-drawer-nav" : "nav-desktop-links"}>
        {sections.map(id => (
          <li key={id}><a href={"#" + id} aria-current={id === active ? "location" : undefined}
            onClick={onSelect}>{t.nav[id]}</a></li>
        ))}
      </ul>
    </nav>
  );
}

export function Navbar({ lang, setLang, t, mobileOpen, onToggleMobile, loading, active, setActive }) {
  const [scrolled, setScrolled] = useState(false);
  const initialHash = useRef(window.location.hash);

  useEffect(() => {
    let frame;
    function update() {
      frame = null;
      const y = window.scrollY;
      setScrolled(y > 20);
      let current = "desserts";
      if (y + window.innerHeight >= document.documentElement.scrollHeight - 3) {
        current = "contact";
      } else {
        const line = Math.max(100, Math.min(290, window.innerHeight * .34));
        for (const id of sections.slice(1)) {
          const section = document.getElementById(id);
          if (section && section.getBoundingClientRect().top <= line) current = id;
        }
      }
      setActive(current);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(document.querySelector("main"));
    const events = ["scroll", "resize", "hashchange", "pageshow"];
    events.forEach(event => window.addEventListener(event, schedule, { passive: true }));
    update();
    return () => {
      events.forEach(event => window.removeEventListener(event, schedule));
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [setActive]);

  useEffect(() => {
    if (loading || !initialHash.current) return;
    let live = true;
    document.fonts.ready.then(() => {
      if (!live || initialHash.current !== window.location.hash) return;
      const id = initialHash.current.slice(1);
      if (id === "top" || sections.includes(id)) document.getElementById(id)?.scrollIntoView({behavior: "instant"});
      initialHash.current = "";
    });
    return () => { live = false; };
  }, [loading]);

  return (
    <header className={"site-header" + (scrolled ? " is-scrolled" : "")}>
      <div className="nav-inner">
        <a href="#top" className="brand-mark-link" aria-label="Kūkotava">
          <img src="/media/brand/logo-official-480.webp" alt="Kūkotava" width="480" height="180" />
        </a>
        <NavigationLinks t={t} active={active} />
        <div className="nav-controls">
          <label className="locale">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.3" ry="10"/><path d="M2 12h20"/>
            </svg>
            <select aria-label={t.nav.langLabel} value={lang} onChange={event => setLang(event.target.value)}>
              {SUPPORTED_LANGUAGES.map(code => <option key={code} value={code}>{code.toUpperCase()}</option>)}
            </select>
            <svg width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m1 1 5 5 5-5"/></svg>
          </label>
          <button type="button" className="hamburger-btn" aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer" aria-label={t.nav.menuOpen} onClick={onToggleMobile}>
            <span/><span/>
          </button>
        </div>
      </div>
    </header>
  );
}
