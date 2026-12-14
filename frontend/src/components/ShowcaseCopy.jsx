import { formatPrice } from "../data/presentation";

// Size to the tallest translated entry using one grid cell. This leaves the
// buttons stationary even when a new name wraps, without measuring on resize.
export function ShowcaseCopy({ items, motion, kind, t, lang, fieldLang, pickField }) {
  const dessert = kind === "hero";
  function entry(product, visible) {
    const Heading = visible ? (dessert ? "h1" : "h2") : "div";
    return (
      <div key={visible ? "current" : product.id} ref={visible ? motion.copy : null}
        className={kind + "-editorial-copy"} aria-hidden={visible ? undefined : true}>
        <p className="category" lang={fieldLang(product, "categoryName")}>
          {pickField(product, "categoryName") || (dessert ? t.nav.desserts : t.nav.drinks)}
        </p>
        <Heading id={visible && dessert ? "hero-product-name" : undefined}
          className={kind + "-title"} lang={fieldLang(product, "name")}>{pickField(product, "name")}</Heading>
        <p className="description" lang={fieldLang(product, "shortDescription")}>
          {pickField(product, "shortDescription")}
        </p>
        <span className={product.priceEur == null ? "price-at-cafe" : kind + "-price"}>
          {formatPrice(product, t, lang)}
        </span>
      </div>
    );
  }
  return <div className="copy-stack">
    {entry(motion.current, true)}
    {items.map(item => entry(item, false))}
  </div>;
}
