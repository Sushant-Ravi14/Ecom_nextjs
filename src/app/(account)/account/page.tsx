import Link from "next/link";
import { requirePageUser } from "@/lib/auth-helpers";
import { getUserOrders } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await requirePageUser("/account");
  const orders = await getUserOrders(user.id);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Name
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {user.name || "Customer"}
            </dd>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Email
            </dt>
            <dd className="mt-1 truncate text-sm font-semibold text-slate-900">
              {user.email}
            </dd>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Role
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {user.role}
            </dd>
          </div>
        </dl>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Order Activity</h2>
            <p className="text-sm text-slate-500">
              You have placed {orders.length}{" "}
              {orders.length === 1 ? "order" : "orders"} so far.
            </p>
          </div>
          <Link
            href="/orders"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
