import { Suspense } from "react";
import Link from "next/link";
import { requirePageAdmin } from "@/lib/auth-helpers";
import { AccessDenied } from "@/components/AccessDenied";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { ORDER_STATUS_META } from "@/lib/order-status";
import { formatDateTime, formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

async function AdminDashboardContent() {
  const stats = await getAdminDashboardStats();

  const orderCards = [
    { label: "Total Orders", value: stats.orderCounts.total },
    { label: "Pending", value: stats.orderCounts.pending },
    { label: "In Progress", value: stats.orderCounts.inProgress },
    { label: "Delivered", value: stats.orderCounts.delivered },
    {
      label: "Cancelled / Rejected",
      value: stats.orderCounts.cancelledAndRejected,
    },
    { label: "Returns Pending", value: stats.orderCounts.returnsPending },
  ];

  const revenueCards = [
    { label: "Today", value: stats.revenue.today },
    { label: "Yesterday", value: stats.revenue.yesterday },
    { label: "This Week (Mon–Now)", value: stats.revenue.thisWeek },
    { label: "Last Full Week", value: stats.revenue.lastWeek },
    { label: "This Month", value: stats.revenue.thisMonth },
    { label: "All-Time Net Ledger", value: stats.revenue.allTime },
  ];

  return (
    <div className="space-y-8">
      {/* Revenue Ledger Cards */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Revenue Ledger ({stats.timeZone})
          </h2>
          <span className="text-xs text-slate-500">
            SALE on Delivered • REFUND on Returned
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {revenueCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-xs font-medium text-slate-400">{card.label}</p>
              <p className="mt-2 text-2xl font-extrabold text-emerald-400">
                {formatPrice(card.value)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Order Counts & Catalog Summary */}
      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">
          Order Pipeline &amp; Store Metrics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {orderCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-xs font-medium text-slate-400">{card.label}</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {card.value}
              </p>
            </div>
          ))}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-xs font-medium text-slate-400">
              Active Products
            </p>
            <p className="mt-2 text-2xl font-bold text-indigo-400">
              {stats.catalog.totalActiveProducts}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-xs font-medium text-slate-400">
              Registered Customers
            </p>
            <p className="mt-2 text-2xl font-bold text-indigo-400">
              {stats.catalog.totalCustomers}
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-indigo-400 hover:underline"
            >
              Manage all
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-slate-400">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2 pr-3">Order</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {stats.recentOrders.map((order) => {
                    const meta = ORDER_STATUS_META[order.status];
                    return (
                      <tr key={order.id}>
                        <td className="py-3 pr-3 font-mono font-semibold text-white">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="hover:text-indigo-400"
                          >
                            {order.orderNumber}
                          </Link>
                          <div className="text-[10px] font-normal text-slate-500">
                            {formatDateTime(order.createdAt)}
                          </div>
                        </td>
                        <td className="py-3 pr-3 text-slate-300">
                          {order.customerEmail || order.shippingAddress.fullName}
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3 text-right font-semibold text-white">
                          {formatPrice(order.total)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Low Stock Alert */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-white">
              Low Stock Products (&le; 5)
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-indigo-400 hover:underline"
            >
              View inventory
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <p className="text-sm text-slate-400">
              All active products have healthy stock levels.
            </p>
          ) : (
            <ul className="divide-y divide-slate-800 text-sm">
              {stats.lowStockProducts.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">
                      {product.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {product.category} • {formatPrice(product.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        product.stock === 0
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {product.stock} left
                    </span>
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="text-xs font-semibold text-indigo-400 hover:underline"
                    >
                      Restock
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default async function AdminDashboardPage() {
  const admin = await requirePageAdmin("/admin");
  if (!admin) return <AccessDenied />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-400">
            Real-time order pipeline, stock alerts, and revenue ledger.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          + Add Product
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="h-28 animate-pulse rounded-2xl bg-slate-800" />
            <div className="h-28 animate-pulse rounded-2xl bg-slate-800" />
            <div className="h-28 animate-pulse rounded-2xl bg-slate-800" />
          </div>
        }
      >
        <AdminDashboardContent />
      </Suspense>
    </div>
  );
}
