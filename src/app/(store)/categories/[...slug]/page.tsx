import Link from "next/link";
import { listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 60;

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const category = decodeURIComponent(slug[0] || "");
  const subCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;

  const result = await listProducts({
    category,
    subCategory,
    limit: 24,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-slate-900">
          Home
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${encodeURIComponent(category)}`}
          className="hover:text-slate-900"
        >
          {category}
        </Link>
        {subCategory && (
          <>
            <span>/</span>
            <span className="font-medium text-slate-800">{subCategory}</span>
          </>
        )}
      </nav>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {subCategory ? `${category} — ${subCategory}` : category}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {result.total} {result.total === 1 ? "product" : "products"} found
          </p>
        </div>
        <Link
          href={`/products?category=${encodeURIComponent(category)}`}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Filter &amp; Sort in Catalog
        </Link>
      </div>

      {result.products.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            No products found in this category.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-flex rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Explore All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {result.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
