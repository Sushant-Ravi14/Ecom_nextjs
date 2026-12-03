import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-lg font-extrabold tracking-tight text-white">
              Shop<span className="text-indigo-400">zy</span>
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Curated everyday electronics, apparel, homeware, and outdoor gear
              with Cash on Delivery across India.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Shop</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/products" className="transition hover:text-white">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/Electronics"
                  className="transition hover:text-white"
                >
                  Electronics
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/Fashion"
                  className="transition hover:text-white"
                >
                  Fashion
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/Home%20%26%20Living"
                  className="transition hover:text-white"
                >
                  Home &amp; Living
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Account</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/orders" className="transition hover:text-white">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="transition hover:text-white">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition hover:text-white">
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Company</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/about" className="transition hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition hover:text-white">
                  Terms &amp; Returns
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs text-slate-400">
          &copy; {new Date().getFullYear()} Shopzy. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
