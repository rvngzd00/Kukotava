import { BeverageCarousel } from "./BeverageCarousel";
import { formatPrice } from "../data/presentation";

function Waters({ items, t, pickField, fieldLang, lang }) {
  if (!items.length) return null;
  return (
    <div className="water-list">
      <h3>{pickField(items[0], "categoryName") || t.nav.drinks}</h3>
      <dl>{items.map(item => (
        <div key={item.id}>
          <dt lang={fieldLang(item, "name")}>{pickField(item, "name")}</dt>
          <dd>{formatPrice(item, t, lang)}</dd>
        </div>
      ))}</dl>
    </div>
  );
}

export function BeverageSection({ beverages, ...props }) {
  const available = beverages.filter(item => item.isAvailable && item.isPublic && item.isActive);
  const cups = available.filter(item => item.vesselType === "cup");
  const waters = available.filter(item => item.vesselType !== "cup");
  const list = <Waters items={waters} {...props} />;
  return (
    <section id="drinks" className="drinks" aria-label={props.t.nav.drinks}>
      {cups.length ? <BeverageCarousel items={cups} key={cups.map(item => item.id).join()} {...props}>
        {list}
      </BeverageCarousel> : <div className="drinks-empty">{waters.length ? list : props.t.drinks.emptyBody}</div>}
    </section>
  );
}
