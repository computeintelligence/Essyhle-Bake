import { useLocation } from "@tanstack/react-router";
import useScrollReveal from "@/hooks/useScrollReveal";

export default function PageTransition({ children, reveal = false }) {
  const { pathname } = useLocation();
  const containerRef = useScrollReveal(reveal);

  return (
    <div
      key={pathname}
      ref={containerRef}
      className={reveal ? "eb-page eb-page-reveal" : "eb-page"}
    >
      {children}
    </div>
  );
}