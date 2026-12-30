const BUMP_CLASS = "eb-cart-bump";

function bumpCart(target) {
  target.classList.remove(BUMP_CLASS);
  // restart the animation even when items are added in quick succession
  void target.offsetWidth;
  target.classList.add(BUMP_CLASS);
  window.setTimeout(() => target.classList.remove(BUMP_CLASS), 620);
}

/**
 * Flies a small thumbnail of the added product from the tapped button into the
 * cart icon in the header, then bumps the cart. Falls back to just the bump
 * when motion is reduced or the Web Animations API is unavailable.
 */
export function flyToCart(imageUrl, fromElement) {
  if (typeof window === "undefined" || !fromElement) return;
  const target = document.querySelector("[data-cart-target]");
  if (!target) return;

  const reduceMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (reduceMotion || typeof fromElement.animate !== "function") {
    bumpCart(target);
    return;
  }

  const from = fromElement.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const size = Math.round(Math.min(72, Math.max(44, from.width)));

  const chip = document.createElement("span");
  chip.style.cssText = [
    "position:fixed",
    `left:${from.left + from.width / 2 - size / 2}px`,
    `top:${from.top + from.height / 2 - size / 2}px`,
    `width:${size}px`,
    `height:${size}px`,
    "border-radius:9999px",
    "pointer-events:none",
    "z-index:90",
    "background-color:#E8C79A",
    imageUrl ? `background-image:url('${imageUrl}')` : "",
    "background-size:cover",
    "background-position:center",
    "border:2px solid #FBF5EA",
    "box-shadow:0 14px 28px -12px rgba(42,26,15,0.65)",
  ]
    .filter(Boolean)
    .join(";");

  document.body.appendChild(chip);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);

  const animation = chip.animate(
    [
      { transform: "translate(0px, 0px) scale(1)", opacity: 1, offset: 0 },
      {
        transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(0.85)`,
        opacity: 1,
        offset: 0.55,
      },
      {
        transform: `translate(${dx}px, ${dy}px) scale(0.18)`,
        opacity: 0,
        offset: 1,
      },
    ],
    {
      duration: 820,
      easing: "cubic-bezier(0.4, 0, 0.2, 1)",
      fill: "forwards",
    },
  );

  animation.onfinish = () => {
    chip.remove();
    bumpCart(target);
  };
}