import Link from "next/link";
import Image from "next/image";
import { requirePageAdmin } from "@/lib/auth-helpers";
import { AccessDenied } from "@/components/AccessDenied";
import { getFilterOptions, listProducts } from "@/lib/services/product.service";
import { formatPrice } from "@/lib/format";
import { AdminDeleteProductButton } from "@/components/AdminDeleteProductButton";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}) {
  const admin = await requirePageAdmin("/admin/products");
  if (!admin) return <AccessDenied />;

  const sp = await searchParams;
  const search = sp.search || "";
  const category = sp.category || "";
  const page = Math.max(1, Number(sp.page) || 1);

  const [result, filterOptions] = await Promise.all([
    listProducts({
      search,
      category: category || undefined,
      page,
      limit: 12,
      includeInactive: true,
    }),
    getFilterOptions(),
  ]);

  function buildUrl(nextPage: number) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    params.set("page", String(nextPage));
    return `/admin/products?${params.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Products Inventory</h1>
          <p className="mt-1 text-sm text-slate-400">
            Create, edit, restock, or archive storefront products.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          + Add Product
        </Link>
      </div>

      <form
        action="/admin/products"
        method="GET"
        className="flex flex-wrap gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4"
      >
        <label htmlFor="admin-prod-search" className="sr-only">
          Search products
        </label>
        <input
          id="admin-prod-search"
          name="search"
          type="search"
          defaultValue={search}
          placeholder="Search product name or brand..."
          className="min-w-56 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder:text-slate-500"
        />

        <label htmlFor="admin-prod-category" className="sr-only">
          Filter by category
        </label>
        <select
          id="admin-prod-category"
          name="category"
          defaultValue={category}
          className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
        >
          <option value="">All Categories</option>
          {filterOptions.categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Filter
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-5 py-3.5">Product</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Price</th>
              <th className="px-5 py-3.5">Stock</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {result.products.map((product) => (
              <tr key={product.id} className="hover:bg-slate-800/40">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-800">
                      <Image
                        src={
                          product.images[0] || "/images/products/headphones.jpg"
                        }
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{product.name}</p>
                      <p className="text-xs text-slate-400">{product.brand}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-300">
                  {product.category} / {product.subCategory}
                </td>
                <td className="px-5 py-3.5 font-semibold text-white">
                  {formatPrice(product.price)}
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      product.stock === 0
                        ? "bg-rose-500/20 text-rose-300"
                        : product.stock <= 5
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {product.stock}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-xs">
                  {product.isActive ? (
                    <span className="text-emerald-400">Active</span>
                  ) : (
                    <span className="text-slate-500">Archived</span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-slate-700"
                    >
                      Edit
                    </Link>
                    <AdminDeleteProductButton
                      productId={product.id}
                      productName={product.name}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {result.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            Page {result.page} of {result.totalPages} ({result.total} products)
          </span>
          <div className="flex gap-2">
            {result.page > 1 && (
              <Link
                href={buildUrl(result.page - 1)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200 hover:bg-slate-800"
              >
                Previous
              </Link>
            )}
            {result.page < result.totalPages && (
              <Link
                href={buildUrl(result.page + 1)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200 hover:bg-slate-800"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
