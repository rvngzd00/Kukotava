import { useState } from "react";
import { useLanguage } from "./hooks/useLanguage";
import { useReducedMotion } from "./hooks/useReducedMotion";
import { useProducts } from "./hooks/useProducts";
import { Navbar } from "./components/Navbar";
import { MobileNavigation } from "./components/MobileNavigation";
import { DessertHero } from "./components/DessertHero";
import { BeverageSection } from "./components/BeverageSection";
import { InteriorShowcase } from "./components/InteriorShowcase";
import { BrandStory } from "./components/BrandStory";
import { LocationSection } from "./components/LocationSection";
import { Footer } from "./components/Footer";

export default function App() {
  const language = useLanguage();
  const { t } = language;
  const reducedMotion = useReducedMotion();
  const { failures, loading, settings, branches, beverages, ...desserts } = useProducts();
  const [active, setActive] = useState("desserts");
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div id="top">
      <a href="#desserts" className="skip-link">{t.skipToContent}</a>
      <Navbar {...language} active={active} setActive={setActive} mobileOpen={mobileOpen} onToggleMobile={() => setMobileOpen(true)} loading={loading} />
      <MobileNavigation {...language} active={active} open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main>
        {failures.length > 0 && (
          <aside className="fetch-error" role="alert">
            {t.status.errorTitle}
            <button type="button" onClick={() => failures.forEach(f => f.reload())}>{t.status.retry}</button>
          </aside>
        )}
        <DessertHero {...language} {...desserts} reducedMotion={reducedMotion} />
        <BeverageSection {...language} beverages={beverages} reducedMotion={reducedMotion} />
        <InteriorShowcase t={t} reducedMotion={reducedMotion} />
        <BrandStory {...language} settings={settings} reducedMotion={reducedMotion} />
        <LocationSection {...language} branches={branches} settings={settings} reducedMotion={reducedMotion} />
      </main>
      <Footer {...language} settings={settings} branches={branches} />
    </div>
  );
}
