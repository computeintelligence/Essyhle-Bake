import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import BrandMark from "@/components/site/BrandMark";
import { ADMIN_NAV } from "@/lib/admin-nav";

const GROUPS = [
  { label: "Owner portal", items: ADMIN_NAV.slice(0, 4) },
  { label: "Content & money", items: ADMIN_NAV.slice(4) },
];

export default function AdminMobileMenu({ open, onClose }) {
  return (
    <div
      className={`fixed inset-0 z-[60] lg:hidden ${
        open ? "opacity-100" : "pointer-events-none opacity-0"
      } transition-opacity duration-500`}
    >
      <button
        type="button"
        aria-label="Close menu"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-[#1B1109]/45 backdrop-blur-md"
      />

      <div
        className={`relative mx-3 mt-[72px] max-h-[calc(100dvh-170px)] overflow-y-auto rounded-[30px] border border-white/60 bg-cream/75 p-3 shadow-[0_40px_90px_-30px_rgba(20,12,6,0.85)] backdrop-blur-2xl transition-all duration-500 ${
          open ? "translate-y-0 opacity-100" : "-translate-y-5 opacity-0"
        }`}
      >
        <div className="flex items-center gap-3 rounded-[22px] bg-white/85 p-3">
          <BrandMark className="h-10 w-10 shrink-0 text-terracotta" />
          <div className="min-w-0">
            <p className="font-display text-[17px] leading-none text-chocolate">
              Essyhle Bake
            </p>
            <p className="mt-1.5 text-[10px] uppercase tracking-[0.2em] text-terracotta">
              Owner portal
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-sand text-chocolate/60 transition hover:text-chocolate"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {GROUPS.map((group) => (
          <div key={group.label} className="mt-4">
            <p className="px-2 text-[10px] font-medium uppercase tracking-[0.22em] text-terracotta">
              {group.label}
            </p>
            <div className="mt-1">
              {group.items.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={onClose}
                  activeOptions={{ exact: to === "/admin" }}
                  className="flex items-center gap-3.5 rounded-2xl px-2 py-3.5 text-[15.5px] text-chocolate/75 transition-colors duration-300 hover:bg-white/60"
                  activeProps={{
                    className:
                      "flex items-center gap-3.5 rounded-2xl bg-white/75 px-2 py-3.5 text-[15.5px] font-medium text-chocolate",
                  }}
                >
                  <Icon className="h-[19px] w-[19px] text-chocolate/45" strokeWidth={1.6} />
                  {label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}