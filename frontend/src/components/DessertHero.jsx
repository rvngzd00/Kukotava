import { useRef, useState } from "react";
import { DessertProductStage } from "./DessertProductStage";
import { ShowcaseCopy } from "./ShowcaseCopy";
import { ShowcaseControls } from "./ShowcaseControls";
import { useShowcase } from "../hooks/useShowcase";
import { formatPrice, mediaFor } from "../data/presentation";

function MenuToggle({ t, open, onToggle, buttonRef }) {
  return (
    <button className="menu-toggle" type="button" ref={buttonRef} aria-expanded={open}
      aria-controls={open ? "pastry-menu" : undefined} onClick={onToggle}>
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14" />
      </svg>
      {open ? t.hero.catalogToggleClose : t.hero.catalogToggleOpen}
    </button>
  );
}

function Catalogue({ items, categories, hero, select, close, t, pickField, fieldLang, lang }) {
  const [filter, setFilter] = useState("all");
  const choices = categories.filter(c => items.some(item => item.categoryId === c.id));
  const rows = items.filter(item => filter === "all" || item.categoryId === filter);
  const title = useRef(null);
  function focusMenu(node) {
    if (!node || title.current) return;
    title.current = node;
    node.focus({preventScroll: true});
    node.scrollIntoView({block: "start"});
  }

  return (
    <section className="hero-catalog" id="pastry-menu" aria-labelledby="menu-heading">
      <div className="catalog-heading-row">
        <h2 id="menu-heading" tabIndex={-1} ref={focusMenu}>{t.hero.catalogToggleOpen}</h2>
        <button type="button" className="catalog-close" onClick={close} aria-label={t.hero.catalogToggleClose}>×</button>
      </div>
      {choices.length > 0 && <div className="catalog-filters" role="group" aria-label={t.hero.allCategories}>
        {[{id: "all"}, ...choices].map(c => (
          <button type="button" key={c.id} onClick={() => setFilter(c.id)} aria-pressed={filter === c.id}
            lang={fieldLang(c, "name")}>
            {c.id === "all" ? t.hero.allCategories : pickField(c, "name")}
          </button>
        ))}
      </div>}
      <div className="catalog-list">
        {rows.map(item => {
          const image = mediaFor(item);
          const index = hero.findIndex(p => p.id === item.id);
          const status = item.availabilityStatus === "sold_out" ? t.hero.statusSoldOut :
            !item.isAvailable || item.availabilityStatus === "unconfirmed" ? t.hero.statusUnconfirmed : t.hero.statusListed;
          const name = pickField(item, "name");
          return (
            <article key={item.id} className="catalog-row" data-id={item.id}>
              {image && <img className="catalog-thumb" src={image.thumbnail} alt="" width="90" height="80"
                loading="lazy" onError={e => { e.currentTarget.hidden = true; }} />}
              <div className="catalog-copy">
                <div className="catalog-title">
                  <h3 lang={fieldLang(item, "name")}>{name}</h3>
                  <span>{formatPrice(item, t, lang)}</span>
                </div>
                {!item.isPrototypeAsset && <p lang={fieldLang(item, "shortDescription")}>{pickField(item, "shortDescription")}</p>}
                <div className="catalog-actions">
                  <span>{status}</span>
                  {index >= 0 && <button className="catalog-serve" type="button"
                    aria-label={t.hero.putOnPlate + " · " + name} onClick={() => select(index)}>{t.hero.putOnPlate}</button>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Details({ product, t, pickField, fieldLang }) {
  const facts = [
    ["weight", product.weightG && product.weightG + " g"],
    ["diameter", product.diameterCm && product.diameterCm + " cm"],
    ["servings", product.servings],
    ["ingredients", pickField(product, "ingredients")],
    ["allergens", pickField(product, "allergens")],
  ].filter(([, value]) => value);
  if (!facts.length) return null;
  return (
    <details className="product-facts">
      <summary>{t.hero.detailsShow}</summary>
      <dl>{facts.map(([key, value]) => (
        <div key={key}><dt>{t.hero[key]}</dt><dd lang={fieldLang(product, key)}>{value}</dd></div>
      ))}</dl>
    </details>
  );
}

function Selection({ heroDesserts, initialHeroIndex, catalogDesserts, categories, reducedMotion, t, pickField, fieldLang, lang }) {
  const motion = useShowcase(heroDesserts, initialHeroIndex, reducedMotion);
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  const product = motion.current;
  const name = pickField(product, "name");
  const price = product ? formatPrice(product, t, lang) : "";

  function close(index) {
    setOpen(false);
    if (index != null) motion.goTo(index);
    const target = index == null ? button.current : motion.stage.current;
    target?.focus({preventScroll:true});
    document.getElementById("desserts").scrollIntoView();
  }

  return (
    <>
      <div className="dessert-scene">
        {product && <DessertProductStage motion={motion} reducedMotion={reducedMotion} t={t}
          label={t.hero.plateTitle + " · " + name} />}
        <div className="hero-editorial-column">
          {product ? (
            <ShowcaseCopy motion={motion} items={heroDesserts} kind="hero" t={t} lang={lang} fieldLang={fieldLang} pickField={pickField} />
          ) : <><h1 id="hero-product-name">{t.hero.emptyTitle}</h1><p className="description">{t.hero.emptyBody}</p></>}
          {product && <ShowcaseControls motion={motion} count={heroDesserts.length} labels={t.hero} kind="hero" name={name} price={price} />}
          {catalogDesserts.length > 0 && <MenuToggle t={t} open={open} buttonRef={button}
            onToggle={() => open ? close() : setOpen(true)} />}
          {product && <Details key={product.id} product={product} t={t} pickField={pickField} fieldLang={fieldLang} />}
        </div>
      </div>
      {open && <Catalogue items={catalogDesserts} categories={categories} hero={heroDesserts}
        close={() => close()} select={close} t={t} lang={lang} pickField={pickField} fieldLang={fieldLang} />}
    </>
  );
}

export function DessertHero(props) {
  return (
    <section id="desserts" className="dessert-hero" tabIndex={-1} aria-label={props.t.nav.desserts}>
      {props.isHydrating ? <div className="dessert-scene loading" role="status">{props.t.status.loading}</div> :
        <Selection key={props.heroDesserts.map(item => item.id).join()} {...props} />}
    </section>
  );
}
