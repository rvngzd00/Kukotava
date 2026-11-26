export function ProductShadow({ isVisible }) {
  if (!isVisible) return null;
  return <div className="dessert-shadow-layer" aria-hidden="true" />;
}
