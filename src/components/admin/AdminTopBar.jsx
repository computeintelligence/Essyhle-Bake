import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import BrandMark from "@/components/site/BrandMark";

export default function AdminTopBar({ onSignOut }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 lg:hidden">
      <div className="px-3 pt-3 sm:px-5">
        <div className="flex items-center justify-between gap-3 rounded-full border border-white/20 bg-[#1B1109]/55 px-4 py-2.5 text-cream shadow-[0_18px_40px_-24px_rgba(0,0,0,0.85)] backdrop-blur-xl">
          <Link to="/admin" className="flex min-w-0 items-center gap-2.5">
            <BrandMark className="h-8 w-8 shrink-0 text-gold" />
            <span className="min-w-0">
              <span className="block truncate font-display text-[17px] leading-none text-cream">
                Essyhle Bake
              </span>
              <span className="text-[8.5px] uppercase tracking-[0.24em] text-cream/75">
                Owner portal
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-terracotta text-cream transition hover:bg-[#c2693f]"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}