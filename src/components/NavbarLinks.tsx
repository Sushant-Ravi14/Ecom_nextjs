"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/products", label: "Shop", matchPrefix: "/products" },
  { href: "/categories", label: "Categories", matchPrefix: "/categories" },
  { href: "/about", label: "About", matchPrefix: "/about" },
  { href: "/contact", label: "Contact", matchPrefix: "/contact" },
];

export function NavbarLinks() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className="hidden items-center gap-1 text-sm font-medium md:flex"
    >
      {NAV_LINKS.map((link) => {
        const isActive =
          pathname === link.href ||
          pathname.startsWith(`${link.matchPrefix}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? "page" : undefined}
            className={`rounded-lg px-3 py-1.5 transition ${
              isActive
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
