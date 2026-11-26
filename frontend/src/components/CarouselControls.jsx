export function CarouselControls({
  total,
  activeIndex,
  onPrev,
  onNext,
  onGoTo,
  prevLabel,
  nextLabel,
  itemLabelPrefix = "",
}) {
  if (total <= 1) return null;

  return (
    <div className="carousel-controls">
      <div className="nav-circle-group">
        <button
          type="button"
          className="carousel-arrow-btn"
          aria-label={prevLabel}
          onClick={onPrev}
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          className="carousel-arrow-btn"
          aria-label={nextLabel}
          onClick={onNext}
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <ul className="carousel-dots" aria-label="Pozīcijas">
        {Array.from({ length: total }).map((_, idx) => (
          <li key={idx}>
            <button
              type="button"
              className={`carousel-dot-btn ${idx === activeIndex ? "is-active" : ""}`}
              aria-label={`${itemLabelPrefix} ${idx + 1} / ${total}`.trim()}
              aria-current={idx === activeIndex ? "true" : undefined}
              onClick={() => onGoTo(idx, idx > activeIndex ? 1 : -1)}
            >
              <span className="carousel-dot-pip" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <span className="carousel-counter" aria-hidden="true">
        {String(activeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </span>
    </div>
  );
}
