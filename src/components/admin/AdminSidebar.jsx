import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import BrandMark from "@/components/site/BrandMark";
import { ADMIN_NAV } from "@/lib/admin-nav";

export default function AdminSidebar({ user, onSignOut }) {
  const name = user?.full_name || user?.email || "Owner";

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[268px] flex-col border-r border-white/10 bg-[#23150C] text-cream lg:flex">
      <div className="flex items-center gap-3 px-6 pb-5 pt-7">
        <BrandMark className="h-9 w-9 text-gold" />
        <span>
          <span className="block font-display text-[19px] leading-none">
            Essyhle Bake
          </span>
          <span className="text-[9px] uppercase tracking-[0.26em] text-gold/80">
            Owner portal
          </span>
        </span>
      </div>

      <div className="mx-6 h-px bg-gradient-to-r from-gold/45 to-transparent" />

      <p className="px-6 pb-2 pt-6 text-[9px] uppercase tracking-[0.26em] text-cream/35">
        Workspace
      </p>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {ADMIN_NAV.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: to === "/admin" }}
            className="group flex items-center gap-3 rounded-[13px] px-3 py-2.5 text-[12.5px] text-cream/60 transition hover:bg-white/10 hover:text-cream"
            activeProps={{
              className:
                "flex items-center gap-3 rounded-[13px] px-3 py-2.5 text-[12.5px] bg-gradient-to-r from-terracotta to-[#a85a35] text-cream font-medium shadow-[0_14px_30px_-18px_rgba(0,0,0,0.9)]",
            }}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-[13px] px-2 py-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold/20 font-display text-[14px] text-gold">
            {name.slice(0, 1).toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[12px] text-cream/85">{name}</span>
            <span className="text-[9px] uppercase tracking-[0.18em] text-cream/35">
              Owner
            </span>
          </span>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-[11px] bg-terracotta px-2 py-2 text-[10px] uppercase tracking-[0.12em] text-cream transition hover:bg-[#c2693f]"
        >
          Sign out <LogOut className="h-3 w-3" />
        </button>
      </div>
    </aside>
  );
}