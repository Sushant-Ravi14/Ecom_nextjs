"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

interface ProductsFilterSidebarProps {
  categories: string[];
  subCategories: string[];
  brands: string[];
}

export function ProductsFilterSidebar({
  categories,
  subCategories,
  brands,
}: ProductsFilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") ?? "";
  const currentSubCategory = searchParams.get("subCategory") ?? "";
  const currentBrand = searchParams.get("brand") ?? "";
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  useEffect(() => {
    setMinPrice(searchParams.get("minPrice") ?? "");
    setMaxPrice(searchParams.get("maxPrice") ?? "");
  }, [searchParams]);

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  }

  function applyPriceFilter(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    else params.delete("minPrice");
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
    else params.delete("maxPrice");
    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  }

  function clearAll() {
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  }

  const hasFilters =
    Boolean(currentCategory) ||
    Boolean(currentSubCategory) ||
    Boolean(currentBrand) ||
    Boolean(searchParams.get("minPrice")) ||
    Boolean(searchParams.get("maxPrice")) ||
    Boolean(searchParams.get("search"));

  return (
    <aside className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
          Filters
        </h2>
        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <div>
        <label
          htmlFor="filter-category"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
        >
          Category
        </label>
        <select
          id="filter-category"
          value={currentCategory}
          onChange={(e) => updateParam("category", e.target.value)}
          className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-subcategory"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
        >
          Subcategory
        </label>
        <select
          id="filter-subcategory"
          value={currentSubCategory}
          onChange={(e) => updateParam("subCategory", e.target.value)}
          className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
        >
          <option value="">All Subcategories</option>
          {subCategories.map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-brand"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
        >
          Brand
        </label>
        <select
          id="filter-brand"
          value={currentBrand}
          onChange={(e) => updateParam("brand", e.target.value)}
          className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
        >
          <option value="">All Brands</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      <form onSubmit={applyPriceFilter} className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Price Range (INR)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="min-price" className="sr-only">
              Minimum price
            </label>
            <input
              id="min-price"
              type="number"
              min={0}
              placeholder="Min ₹"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              Maximum price
            </label>
            <input
              id="max-price"
              type="number"
              min={0}
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
        >
          Apply Price
        </button>
      </form>
    </aside>
  );
}
