import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Product Not Found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The product you are looking for does not exist or is no longer active.
      </p>
      <Link
        href="/products"
        className="mt-6 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
      >
        Browse All Products
      </Link>
    </div>
  );
}
