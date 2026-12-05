import Link from "next/link";
import Image from "next/image";
import {
  getFilterOptions,
  getHomeShowcaseProducts,
} from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesIndexPage() {
  const [filterOptions, showcase] = await Promise.all([
    getFilterOptions(),
    getHomeShowcaseProducts(),
  ]);

  const sampleImageMap = new Map(
    showcase.categories.map((c) => [c.category, c.sampleImage])
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          All Categories
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Browse Shopzy departments and subcategories backed by live inventory.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
        {filterOptions.categoryTree.map((group) => (
          <div
            key={group.category}
            className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 transition hover:border-slate-300"
          >
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                <Image
                  src={
                    sampleImageMap.get(group.category) ||
                    "/images/products/headphones.jpg"
                  }
                  alt={group.category}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <Link
                  href={`/categories/${encodeURIComponent(group.category)}`}
                  className="text-xl font-bold text-slate-900 hover:text-indigo-600"
                >
                  {group.category}
                </Link>
                <p className="mt-0.5 text-sm text-slate-500">
                  {group.count} {group.count === 1 ? "product" : "products"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
              {group.subCategories.map((sub) => (
                <Link
                  key={sub}
                  href={`/categories/${encodeURIComponent(group.category)}/${encodeURIComponent(sub)}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
                >
                  {sub}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
