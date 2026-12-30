import { Link, useLocation } from "@tanstack/react-router";
import BrandMark from "@/components/site/BrandMark";

const FOOTER_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Menu", to: "/menu" },
  { label: "Promotions", to: "/promotions" },
  { label: "Blog", to: "/blog" },
  { label: "Cart", to: "/cart" },
  { label: "Contact Us", to: "/contact" },
];

export default function SiteRail() {
  const { pathname } = useLocation();

  const isActive = (to) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <footer className="mt-10 border-t border-sand bg-cream px-7 py-6 sm:px-10">
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="flex items-center gap-3 text-chocolate">
          <BrandMark className="h-8 w-8" />
          <span className="font-display text-[17px] leading-none">
            Essyhle Bake
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={
                isActive(link.to)
                  ? "text-[11px] uppercase tracking-[0.14em] text-terracotta"
                  : "text-[11px] uppercase tracking-[0.14em] text-chocolate/55 transition hover:text-terracotta"
              }
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <p className="text-[10.5px] uppercase tracking-[0.14em] text-chocolate/35">
            © 2026 Essyhle Bake
          </p>
          <Link
            to="/admin"
            className="text-[10.5px] uppercase tracking-[0.14em] text-chocolate/45 transition hover:text-terracotta"
          >
            Owner portal
          </Link>
        </div>
      </div>
    </footer>
  );
}