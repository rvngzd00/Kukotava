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
import { StatusState } from "./components/StatusState";

export default function App() {
  const { lang, setLang, t, pickField, pickSetting } = useLanguage();
  const reducedMotion = useReducedMotion();
  const {
    status,
    reload,
    heroDesserts,
    catalogDesserts,
    beverages,
    categories,
    settings,
    branches,
    initialHeroIndex,
  } = useProducts();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (status === "error") {
    return (
      <StatusState
        variant="error"
        title={t.status.errorTitle}
        body={t.status.errorBody}
        actionLabel={t.status.retry}
        onAction={reload}
      />
    );
  }

  return (
    <div id="top">
      <a href="#desserts" className="skip-link">
        {t.skipToContent}
      </a>

      <Navbar
        lang={lang}
        setLang={setLang}
        t={t}
        mobileOpen={mobileMenuOpen}
        onToggleMobile={() => setMobileMenuOpen((v) => !v)}
      />

      <MobileNavigation
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        lang={lang}
        setLang={setLang}
        t={t}
      />

      <main>
        <DessertHero
          isHydrating={status === "loading"}
          heroDesserts={heroDesserts}
          catalogDesserts={catalogDesserts}
          categories={categories}
          initialHeroIndex={initialHeroIndex}
          settings={settings}
          t={t}
          pickField={pickField}
          pickSetting={pickSetting}
          reducedMotion={reducedMotion}
        />

        <BeverageSection
          beverages={beverages}
          t={t}
          pickField={pickField}
          reducedMotion={reducedMotion}
        />

        <InteriorShowcase t={t} reducedMotion={reducedMotion} />

        <BrandStory
          settings={settings}
          t={t}
          pickSetting={pickSetting}
          reducedMotion={reducedMotion}
        />

        <LocationSection
          branches={branches}
          settings={settings}
          t={t}
          pickField={pickField}
          reducedMotion={reducedMotion}
        />
      </main>

      <Footer
        settings={settings}
        branches={branches}
        t={t}
        pickField={pickField}
        pickSetting={pickSetting}
      />
    </div>
  );
}
