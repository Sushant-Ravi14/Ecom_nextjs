import Link from "next/link";
import Image from "next/image";
import { CartBadge } from "./CartBadge";
import { NavbarAuthActions } from "./NavbarAuthActions";
import { NavbarLinks } from "./NavbarLinks";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            aria-label="Shopzy Home"
            className="flex items-center"
          >
            <Image
              src="/images/logo.svg"
              alt="Shopzy"
              width={136}
              height={34}
              priority
              className="h-8 w-auto"
            />
          </Link>

          <NavbarLinks />
        </div>

        <div className="flex items-center gap-2.5">
          <CartBadge />
          <NavbarAuthActions />
        </div>
      </div>
    </header>
  );
}
