import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ClipboardList,
  Boxes,
  Inbox,
  Plus,
  X,
} from "lucide-react";
import AdminMobileMenu from "@/components/admin/AdminMobileMenu";

const QUICK = [
  { to: "/admin", label: "Home", icon: LayoutDashboard, exact: true },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
  { to: "/admin/inventory", label: "Stock", icon: Boxes },
  { to: "/admin/inbox", label: "Inbox", icon: Inbox },
];

export default function AdminMobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-[70] px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] lg:hidden">
        <div className="relative mx-auto w-full max-w-[420px]">
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close portal menu" : "Open portal menu"}
            aria-expanded={open}
            className="absolute left-1/2 top-0 z-10 grid h-[58px] w-[58px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-[#C57B47] via-[#B4652F] to-[#8E4A21] text-cream shadow-[0_14px_30px_-8px_rgba(142,74,33,0.9)] ring-4 ring-cream/85 transition-transform duration-500 active:scale-95"
          >
            {open ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
          </button>

          <div className="flex items-stretch justify-between gap-1 rounded-full border border-white/70 bg-cream/85 px-2.5 py-2 shadow-[0_22px_46px_-18px_rgba(28,16,8,0.6)] ring-1 ring-white/40 backdrop-blur-2xl">
            {QUICK.slice(0, 2).map((item) => (
              <QuickLink key={item.to} {...item} />
            ))}
            <span className="w-[58px] shrink-0" aria-hidden="true" />
            {QUICK.slice(2).map((item) => (
              <QuickLink key={item.to} {...item} />
            ))}
          </div>
        </div>
      </nav>

      <AdminMobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function QuickLink({ to, label, icon: Icon, exact }) {
  return (
    <Link
      to={to}
      activeOptions={{ exact: Boolean(exact) }}
      className="flex flex-1 flex-col items-center gap-1 rounded-full px-1 py-1.5 text-[9.5px] font-medium text-chocolate/50 transition-colors duration-300 hover:text-chocolate/75"
      activeProps={{
        className:
          "flex flex-1 flex-col items-center gap-1 rounded-full bg-terracotta/12 px-1 py-1.5 text-[9.5px] font-semibold text-terracotta",
      }}
    >
      <Icon className="h-[19px] w-[19px]" />
      {label}
    </Link>
  );
}