import { useLayoutEffect, useRef } from "react";
import { NavigationLinks } from "./Navbar";
import { SUPPORTED_LANGUAGES } from "../i18n/translations";

export function MobileNavigation({ open, onClose, lang, setLang, t, active }) {
  const drawer = useRef(null);
  useLayoutEffect(() => {
    const node = drawer.current;
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 1000px)");
    function checkWidth() {
      if (!desktop.matches) return;
      node.close();
      document.querySelector(".brand-mark-link").focus({preventScroll:true});
    }
    node.showModal();
    desktop.addEventListener("change", checkWidth);
    return () => desktop.removeEventListener("change", checkWidth);
  }, [open]);

  return (
    <dialog id="mobile-nav-drawer" ref={drawer} className="mobile-drawer" aria-label={t.nav.menuOpen}
      onClose={onClose} onClick={event => { if (event.target === drawer.current) drawer.current.close(); }}>
      <div className="drawer-inner">
        <button type="button" className="drawer-close" aria-label={t.nav.menuClose} onClick={() => drawer.current.close()}>×</button>
        <NavigationLinks t={t} active={active} mobile onSelect={() => drawer.current.close()} />
        <div className="drawer-langs" role="group" aria-label={t.nav.langLabel}>
          {SUPPORTED_LANGUAGES.map(code => <button key={code} type="button" aria-pressed={lang === code}
            onClick={() => setLang(code)}>{code.toUpperCase()}</button>)}
        </div>
      </div>
    </dialog>
  );
}
