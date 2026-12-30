import {
  LayoutDashboard,
  ClipboardList,
  Boxes,
  Tag,
  Wallet,
  PenLine,
  Inbox,
} from "lucide-react";

export const ADMIN_NAV = [
  { to: "/admin", label: "Dashboard", short: "Home", icon: LayoutDashboard },
  { to: "/admin/orders", label: "Orders", short: "Orders", icon: ClipboardList },
  { to: "/admin/inventory", label: "Inventory & pricing", short: "Stock", icon: Boxes },
  { to: "/admin/promotions", label: "Promotions", short: "Promos", icon: Tag },
  { to: "/admin/finance", label: "Finance", short: "Finance", icon: Wallet },
  { to: "/admin/blog", label: "Journal", short: "Blog", icon: PenLine },
  { to: "/admin/inbox", label: "Inbox", short: "Inbox", icon: Inbox },
];