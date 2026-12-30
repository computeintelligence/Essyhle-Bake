import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import BrandMark from "@/components/site/BrandMark";
import { cartCount, useCart } from "@/lib/cart";

const LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Menu", to: "/menu" },
  { label: "Promotions", to: "/promotions" },
  { label: "Blog", to: "/blog" },
  { label: "Contact Us", to: "/contact" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const count = cartCount(useCart());
  const { pathname } = useLocation();

  const isActive = (to) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto w-full max-w-[1440px] px-3 pt-3 sm:px-5">
        <div className="flex items-center justify-between gap-4 rounded-full border border-white/15 bg-[#1B1109]/55 px-4 py-2.5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:px-5">
          <Link to="/" className="flex shrink-0 items-center gap-3 text-cream">
            <BrandMark className="h-9 w-9" />
            <span className="font-display text-[17px] leading-[0.95] tracking-tight">
              Essyhle
              <br />
              Bake
            </span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            {LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className={
                  isActive(link.to)
                    ? "relative text-[12px] uppercase tracking-[0.16em] text-gold after:absolute after:-bottom-1 after:left-1/2 after:h-[2px] after:w-6 after:-translate-x-1/2 after:rounded-full after:bg-gold"
                    : "relative text-[12px] uppercase tracking-[0.16em] text-cream/75 transition hover:text-cream"
                }
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/cart"
              data-cart-target=""
              aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
              className="relative grid h-10 w-10 place-items-center rounded-full bg-terracotta text-cream transition hover:bg-[#c2693f]"
            >
              <ShoppingBag className="h-4 w-4" />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-cream px-1 text-[10px] font-semibold leading-none text-chocolate">
                  {count}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="grid h-10 w-10 place-items-center rounded-full text-cream md:hidden"
              aria-label="Toggle menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="mt-2 rounded-[24px] border border-white/12 bg-[#1B1109]/92 p-3 backdrop-blur-xl md:hidden">
            {LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setOpen(false)}
                className={
                  isActive(link.to)
                    ? "block rounded-xl bg-white/10 px-4 py-3 text-sm uppercase tracking-[0.14em] text-gold"
                    : "block rounded-xl px-4 py-3 text-sm uppercase tracking-[0.14em] text-cream/80"
                }
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}