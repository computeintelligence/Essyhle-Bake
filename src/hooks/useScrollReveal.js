import { useEffect, useRef } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const STAGGER_MS = 70;
const MAX_STAGGER_STEPS = 4;

function innermostSections(root) {
  return Array.from(root.querySelectorAll("section")).filter(
    (section) => !section.querySelector("section"),
  );
}

/**
 * Reveals the sections of a page as they scroll into view, and replays the
 * animation every time they come back. Content stays visible if the browser
 * cannot observe it (no IntersectionObserver, reduced motion).
 */
export default function useScrollReveal(enabled) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || !enabled) return undefined;
    if (typeof IntersectionObserver === "undefined") return undefined;
    if (window.matchMedia(REDUCED_MOTION).matches) return undefined;

    const targets = new Set([...root.children, ...innermostSections(root)]);

    targets.forEach((el) => {
      const index = el.parentElement
        ? Array.prototype.indexOf.call(el.parentElement.children, el)
        : 0;
      el.style.setProperty(
        "--eb-delay",
        `${Math.min(index, MAX_STAGGER_STEPS) * STAGGER_MS}ms`,
      );
      el.classList.add("eb-reveal");
    });

    // Whatever is already on screen at load plays straight away.
    const viewportHeight = window.innerHeight;
    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewportHeight * 0.92 && rect.bottom > 0) {
        el.classList.add("eb-reveal-in");
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            el.classList.add("eb-reveal-in");
          } else {
            el.classList.remove("eb-reveal-in");
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -6% 0px" },
    );

    targets.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      targets.forEach((el) => {
        el.classList.remove("eb-reveal", "eb-reveal-in");
        el.style.removeProperty("--eb-delay");
      });
    };
  }, [enabled]);

  return ref;
}