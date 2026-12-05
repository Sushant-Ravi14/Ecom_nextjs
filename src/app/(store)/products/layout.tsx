import { Suspense } from "react";
import { getFilterOptions } from "@/lib/services/product.service";
import { ProductsFilterSidebar } from "@/components/ProductsFilterSidebar";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const options = await getFilterOptions();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Shop Catalog
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Filter by category, subcategory, brand, or price range.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <div>
          <Suspense
            fallback={
              <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
            }
          >
            <ProductsFilterSidebar
              categories={options.categories}
              subCategories={options.subCategories}
              brands={options.brands}
            />
          </Suspense>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}
