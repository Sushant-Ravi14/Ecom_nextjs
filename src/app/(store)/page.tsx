import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck, Truck, Wallet } from "lucide-react";
import { getHomeShowcaseProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  const { featured, newArrivals, categories } =
    await getHomeShowcaseProducts();

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Everyday Objects Built to Last.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
              Discover thoughtful electronics, heavyweight apparel, artisan
              homeware, and trail-ready outdoor gear — backed by verified buyer
              reviews and 7-day hassle-free returns.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
              >
                Explore Catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories/Electronics"
                className="inline-flex items-center rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Shop Electronics
              </Link>
            </div>

            <div className="mt-9 grid max-w-xl grid-cols-3 gap-4 border-t border-white/10 pt-6 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-indigo-300" />
                <span>COD Available</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-indigo-300" />
                <span>Free Ship ₹1,999+</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-indigo-300" />
                <span>7-Day Returns</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Browse real inventory grouped by department
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-indigo-600 hover:underline"
          >
            View all products
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.category}
              href={`/categories/${encodeURIComponent(cat.category)}`}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                <Image
                  src={cat.sampleImage}
                  alt={cat.category}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600">
                  {cat.category}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {cat.count} {cat.count === 1 ? "item" : "items"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Featured Picks
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Top-rated essentials ready to ship
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                New Arrivals
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest additions to the Shopzy catalog
              </p>
            </div>
            <Link
              href="/products?sort=newest"
              className="text-sm font-semibold text-indigo-600 hover:underline"
            >
              See all
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
