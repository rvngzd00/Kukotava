import { ProductShadow } from "./ProductShadow";

function DessertPicture({ product, altText, eager = false }) {
  const media = product.media;
  if (!media?.hasImage) {
    return (
      <div className="missing-plate-medallion">
        <span style={{ fontFamily: "var(--font-editorial)", fontSize: "1.1rem" }}>{altText}</span>
      </div>
    );
  }

  if (media.isCustomUpload) {
    return (
      <img
        src={media.fallback}
        alt={altText}
        decoding={eager ? "sync" : "async"}
        draggable="false"
      />
    );
  }

  return (
    <picture>
      <source
        srcSet={media.srcSetAvif}
        sizes="(max-width: 767px) 62vw, 420px"
        type="image/avif"
      />
      <source
        srcSet={media.srcSetWebp}
        sizes="(max-width: 767px) 62vw, 420px"
        type="image/webp"
      />
      <img
        src={media.fallback}
        alt={altText}
        decoding={eager ? "sync" : "async"}
        fetchPriority={eager ? "high" : "auto"}
        draggable="false"
      />
    </picture>
  );
}

function getVisualStyle(product, dragOffset = 0) {
  const vc = product.visualConfig || {};
  return {
    "--item-scale": vc.scale ?? 0.6,
    "--item-rotate": vc.rotate ?? 0,
    "--item-offset-x": vc.offsetX ?? 0,
    "--item-offset-y": vc.offsetY ?? 4,
    "--shadow-intensity": vc.shadowIntensity ?? 0.35,
    "--shadow-offset-x": vc.shadowOffsetX ?? 8,
    "--shadow-offset-y": vc.shadowOffsetY ?? 16,
    "--shadow-blur": vc.shadowBlur ?? 22,
    "--drag-x": dragOffset,
  };
}

export function ProductPresentation({
  currentItem,
  outgoingItem,
  direction,
  transitionTick,
  dragOffset,
  pickField,
}) {
  const dirClass = direction >= 0 ? "dir-next" : "dir-prev";

  return (
    <div className="dessert-3d-viewport">
      {outgoingItem ? (
        <div
          key={`out-${outgoingItem.id}-${transitionTick}`}
          className={`dessert-slide-item is-exiting ${dirClass}`}
          style={getVisualStyle(outgoingItem, 0)}
          aria-hidden="true"
        >
          <ProductShadow isVisible={Boolean(outgoingItem.media?.hasImage)} />
          <div className="dessert-image-wrapper">
            <DessertPicture product={outgoingItem} altText="" />
          </div>
        </div>
      ) : null}

      {currentItem ? (
        <div
          key={`in-${currentItem.id}-${transitionTick}`}
          className={`dessert-slide-item ${transitionTick > 0 ? `is-entering ${dirClass}` : ""}`}
          style={getVisualStyle(currentItem, dragOffset)}
        >
          <ProductShadow isVisible={Boolean(currentItem.media?.hasImage)} />
          <div className="dessert-image-wrapper">
            <DessertPicture
              product={currentItem}
              altText={pickField(currentItem, "name")}
              eager={transitionTick === 0}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
