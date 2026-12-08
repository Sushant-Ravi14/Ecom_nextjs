import Link from "next/link";
import { requirePageAdmin } from "@/lib/auth-helpers";
import { AccessDenied } from "@/components/AccessDenied";
import { getAllOrdersAdmin } from "@/lib/services/order.service";
import { ORDER_STATUSES, ORDER_STATUS_META } from "@/lib/order-status";
import { formatDateTime, formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  const admin = await requirePageAdmin("/admin/orders");
  if (!admin) return <AccessDenied />;

  const sp = await searchParams;
  const activeStatus = sp.status || "PENDING";
  const search = sp.search || "";
  const page = Math.max(1, Number(sp.page) || 1);

  const result = await getAllOrdersAdmin({
    status: activeStatus,
    search,
    page,
    limit: 15,
  });

  const tabs = ["PENDING", ...ORDER_STATUSES.filter((s) => s !== "PENDING"), "ALL"] as const;

  function buildUrl(nextStatus: string, nextPage = 1) {
    const params = new URLSearchParams();
    params.set("status", nextStatus);
    if (search) params.set("search", search);
    if (nextPage > 1) params.set("page", String(nextPage));
    return `/admin/orders?${params.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Order Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Review customer orders and enforce status transitions.
        </p>
      </div>

      {/* Search */}
      <form
        action="/admin/orders"
        method="GET"
        className="flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-slate-900 p-4"
      >
        <input type="hidden" name="status" value={activeStatus} />
        <label htmlFor="admin-order-search" className="sr-only">
          Search by order number or customer email
        </label>
        <input
          id="admin-order-search"
          name="search"
          type="search"
          defaultValue={search}
          placeholder="Search by order number or customer email..."
          className="min-w-64 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Search
        </button>
      </form>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const isActive = activeStatus === tab;
          return (
            <Link
              key={tab}
              href={buildUrl(tab)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {tab === "ALL" ? "All Orders" : ORDER_STATUS_META[tab].label}
            </Link>
          );
        })}
      </div>

      {result.orders.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-sm text-slate-400">
          No orders match this status or search filter.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Order #</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Total</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {result.orders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                return (
                  <tr key={order.id} className="hover:bg-slate-800/40">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-white">
                      {order.orderNumber}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-300">
                      <div className="font-medium text-white">
                        {order.customerName || order.shippingAddress.fullName}
                      </div>
                      <div className="text-slate-400">{order.customerEmail}</div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right font-semibold text-white">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-slate-700"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {result.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            Page {result.page} of {result.totalPages} ({result.total} orders)
          </span>
          <div className="flex gap-2">
            {result.page > 1 && (
              <Link
                href={buildUrl(activeStatus, result.page - 1)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200 hover:bg-slate-800"
              >
                Previous
              </Link>
            )}
            {result.page < result.totalPages && (
              <Link
                href={buildUrl(activeStatus, result.page + 1)}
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
