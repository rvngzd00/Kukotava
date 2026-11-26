export function StatusState({ variant = "loading", title, body, actionLabel, onAction }) {
  if (variant === "inline") {
    return (
      <div className="kukotava-frame" role="status" aria-live="polite">
        <div className="kukotava-frame-inner" style={{ textAlign: "center" }}>
          {title ? <h3 className="editorial-heading" style={{ fontSize: "1.6rem", marginBottom: "0.5rem" }}>{title}</h3> : null}
          {body ? <p style={{ margin: 0, color: "var(--color-ink-muted)" }}>{body}</p> : null}
          {actionLabel && onAction ? (
            <button type="button" className="primary-editorial-btn" style={{ marginTop: "1rem" }} onClick={onAction}>
              {actionLabel}
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="status-veil" role={variant === "error" ? "alert" : "status"} aria-live="polite">
      <div className="kukotava-frame" style={{ maxWidth: "480px", width: "100%" }}>
        <div className="kukotava-frame-inner" style={{ display: "grid", gap: "1rem", justifyItems: "center" }}>
          <img
            src="/media/brand/logo-official-480.webp"
            alt="Kūkotava"
            style={{ height: "48px", width: "auto" }}
          />
          {title ? <h1 className="editorial-heading" style={{ fontSize: "1.75rem" }}>{title}</h1> : null}
          {body ? <p style={{ margin: 0, color: "var(--color-ink-muted)" }}>{body}</p> : null}
          {actionLabel && onAction ? (
            <button type="button" className="primary-editorial-btn" onClick={onAction}>
              {actionLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
