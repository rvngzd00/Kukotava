export function Arrow({ direction = "right" }) {
  return (
    <svg className={"arrow arrow-" + direction} aria-hidden="true" width="26" height="20" viewBox="0 0 26 20"
      fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 10h22m-8-7 8 7-8 7" />
    </svg>
  );
}

export function ShowcaseControls({ motion, count, labels, kind, name, price }) {
  const number = n => String(n).padStart(2, "0");
  if (count < 2) return null;
  return (
    <div className="showcase-controls">
      <button type="button" className={kind + "-arrow"} aria-label={labels.prevLabel} onClick={() => motion.change(-1)}>
        <Arrow direction="left" />
      </button>
      <div className="progress" aria-hidden="true">
        <span>{number(motion.index + 1)}</span>
        <div><i style={{transform: "scaleX(" + (motion.index + 1) / count + ")"}} /></div>
        <span>{number(count)}</span>
      </div>
      <button type="button" className={kind + "-arrow"} aria-label={labels.nextLabel} onClick={() => motion.change(1)}>
        <Arrow />
      </button>
      <span className="sr-only" aria-live="polite" aria-atomic="true">{name}, {price}, {motion.index + 1} / {count}</span>
    </div>
  );
}
