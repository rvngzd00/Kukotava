import { BrandedCup } from "./BrandedCup";
import { ShowcaseCopy } from "./ShowcaseCopy";
import { ShowcaseControls } from "./ShowcaseControls";
import { useShowcase } from "../hooks/useShowcase";
import { formatPrice } from "../data/presentation";

export function BeverageCarousel({ items, t, pickField, fieldLang, lang, reducedMotion, children }) {
  const motion = useShowcase(items, 0, reducedMotion, true);
  const drink = motion.current;
  const name = pickField(drink, "name");
  const price = formatPrice(drink, t, lang);
  return (
    <div className="beverage-scene-grid">
      <div className="beverage-vessel-stage" ref={motion.stage} {...motion.events} role="group"
        aria-label={t.nav.drinks + " · " + name} aria-describedby="drink-hint" aria-busy={!!motion.move} tabIndex={0}>
        <span className="sr-only" id="drink-hint">{t.hero.swipeHint}</span>
        <BrandedCup actors={motion.actors} />
      </div>
      <div className="beverage-editorial">
        <ShowcaseCopy motion={motion} items={items} kind="beverage" t={t} lang={lang} fieldLang={fieldLang} pickField={pickField} />
        <ShowcaseControls motion={motion} labels={t.drinks} count={items.length} kind="beverage" name={name} price={price} />
        {children}
      </div>
    </div>
  );
}
