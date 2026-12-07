import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Order Not Found</h1>
      <p className="mt-2 text-sm text-slate-600">
        We couldn&apos;t find that order under your account.
      </p>
      <Link
        href="/orders"
        className="mt-6 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
      >
        Back to My Orders
      </Link>
    </div>
  );
}
