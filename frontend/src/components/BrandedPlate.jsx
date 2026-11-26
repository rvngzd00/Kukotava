export function BrandedPlate({ label }) {
  return (
    <>
      <div className="plate-ambient-shadow" aria-hidden="true" />
      <div className="plate-base-layer">
        <picture>
          <source
            srcSet="/media/brand/plate-clean-560.avif 560w, /media/brand/plate-clean-960.avif 960w, /media/brand/plate-clean-master.avif 1172w"
            sizes="(max-width: 767px) 86vw, (max-width: 899px) 56vw, 570px"
            type="image/avif"
          />
          <source
            srcSet="/media/brand/plate-clean-560.webp 560w, /media/brand/plate-clean-960.webp 960w, /media/brand/plate-clean-master.webp 1172w"
            sizes="(max-width: 767px) 86vw, (max-width: 899px) 56vw, 570px"
            type="image/webp"
          />
          <img
            src="/media/brand/plate-clean-960.png"
            alt={label}
            width="960"
            height="960"
            decoding="sync"
            fetchPriority="high"
          />
        </picture>
      </div>
    </>
  );
}
