"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  Package,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart, exact: false },
  { href: "/admin/products", label: "Products", icon: Package, exact: false },
  { href: "/admin/users", label: "Users", icon: Users, exact: false },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare, exact: false },
];

export function AdminSidebarNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin navigation" className="space-y-1 text-sm">
      {ADMIN_LINKS.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 font-medium transition ${
              isActive
                ? "bg-indigo-600 text-white"
                : "text-slate-200 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Icon
              className={`h-4 w-4 ${isActive ? "text-white" : "text-indigo-400"}`}
            />
            {item.label}
          </Link>
        );
      })}

      <Link
        href="/"
        className="mt-4 flex items-center gap-2.5 rounded-xl border border-slate-800 px-3 py-2.5 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white"
      >
        <Store className="h-4 w-4" />
        Back to Storefront
      </Link>
    </nav>
  );
}
