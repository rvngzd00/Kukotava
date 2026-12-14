import { useState } from "react";

function Porcelain({ layer, onFailure }) {
  const base = "/media/brand/cup-" + layer;
  const variants = ext => [640, 1024, 1536].map(w =>
    base + "-" + (w === 1536 ? "master" : w) + "." + ext + " " + w + "w").join(", ");
  const sizes = "(max-width: 700px) 86vw, (max-width: 1800px) 47vw, 840px";
  return (
    <picture>
      {["avif", "webp"].map(ext => <source key={ext} type={"image/" + ext} srcSet={variants(ext)} sizes={sizes} />)}
      <img src={base + "-1024.png"} alt="" width="1024" height="683" loading="lazy"
        decoding="async" draggable="false" onError={onFailure} />
    </picture>
  );
}

export function BrandedCup({ actors }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={"cup-drag" + (failed ? " no-cup" : "")} aria-hidden="true">
      <div className="cup-artwork">
        {!failed && <Porcelain layer="base" onFailure={() => setFailed(true)} />}
        <div className="cup-liquid-aperture">
          {actors.map((drink, i) => <div data-actor={drink.id} key={drink.id}
            className={"liquid-fill " + drink.liquidPreset + (i ? " incoming" : "")} />)}
        </div>
        {!failed && <Porcelain layer="front-rim" onFailure={() => setFailed(true)} />}
      </div>
    </div>
  );
}
