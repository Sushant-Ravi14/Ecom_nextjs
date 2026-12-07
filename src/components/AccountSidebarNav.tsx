"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Package, User } from "lucide-react";

const ACCOUNT_LINKS = [
  { href: "/account", label: "Profile", icon: User },
  { href: "/orders", label: "My Orders", icon: Package },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
];

export function AccountSidebarNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Account navigation" className="space-y-1 text-sm">
      {ACCOUNT_LINKS.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href ||
          (item.href !== "/account" && pathname.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium transition ${
              isActive
                ? "bg-slate-900 text-white"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Icon
              className={`h-4 w-4 ${isActive ? "text-white" : "text-slate-500"}`}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
