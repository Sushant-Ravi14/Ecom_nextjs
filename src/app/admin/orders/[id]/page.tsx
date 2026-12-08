import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { requirePageAdmin } from "@/lib/auth-helpers";
import { AccessDenied } from "@/components/AccessDenied";
import { getOrderByIdForViewer } from "@/lib/services/order.service";
import { ORDER_STATUS_META } from "@/lib/order-status";
import { formatDateTime, formatPrice } from "@/lib/format";
import { OrderStatusActionsClient } from "@/components/OrderStatusActionsClient";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = await requirePageAdmin(`/admin/orders/${id}`);
  if (!admin) return <AccessDenied />;

  const order = await getOrderByIdForViewer(id, admin.id, "ADMIN");
  if (!order) {
    notFound();
  }

  const meta = ORDER_STATUS_META[order.status];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-indigo-400 hover:underline"
          >
            &larr; Back to Orders
          </Link>
          <h1 className="mt-1 font-mono text-2xl font-bold text-white">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Customer: {order.customerName} ({order.customerEmail}) • Placed{" "}
            {formatDateTime(order.createdAt)}
          </p>
        </div>

        <span
          className={`rounded-full border px-4 py-1.5 text-xs font-bold ${meta.badgeClass}`}
        >
          {meta.label}
        </span>
      </div>

      {/* Transition Controls (rendered on white card for contrast with shared component) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
          Valid Status Transitions
        </h2>
        <OrderStatusActionsClient
          orderId={order.id}
          currentStatus={order.status}
          deliveredAt={order.deliveredAt}
          viewerRole="ADMIN"
        />
        {(order.status === "DELIVERED" ||
          order.status === "CANCELLED" ||
          order.status === "REJECTED" ||
          order.status === "RETURNED" ||
          order.status === "RETURN_REJECTED") && (
          <p className="text-xs text-slate-500">
            No further admin transitions are permitted from {meta.label}.
          </p>
        )}
      </div>

      {/* Order Items */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-base font-bold text-white">Order Items Snapshot</h2>
        <ul className="mt-4 divide-y divide-slate-800">
          {order.items.map((item, idx) => (
            <li
              key={`${item.productId}-${item.variant}-${idx}`}
              className="flex items-center gap-4 py-3.5"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-800">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">{item.name}</p>
                <p className="text-xs text-slate-400">
                  {item.variant} • Qty: {item.quantity} &times;{" "}
                  {formatPrice(item.price)}
                </p>
              </div>
              <p className="text-sm font-bold text-white">
                {formatPrice(item.price * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-slate-800 pt-4 text-sm">
          <div className="flex justify-between text-slate-400">
            <dt>Subtotal</dt>
            <dd className="text-white">{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between text-slate-400">
            <dt>Shipping Fee</dt>
            <dd className="text-white">
              {order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-slate-800 pt-2 text-base font-bold text-white">
            <dt>Total (COD)</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </div>

      {/* Shipping & History */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-base font-bold text-white">Shipping Address</h2>
          <div className="mt-3 space-y-1 text-sm text-slate-300">
            <p className="font-semibold text-white">
              {order.shippingAddress.fullName}
            </p>
            <p>{order.shippingAddress.addressLine}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state} —{" "}
              {order.shippingAddress.pincode}
            </p>
            <p>Phone: {order.shippingAddress.phone}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-base font-bold text-white">Status History</h2>
          <ol className="mt-4 space-y-4">
            {order.statusHistory.map((entry, idx) => (
              <li key={idx} className="border-l-2 border-indigo-500/40 pl-4">
                <p className="text-xs font-bold uppercase text-white">
                  {ORDER_STATUS_META[entry.status]?.label ?? entry.status}
                </p>
                {entry.note && (
                  <p className="mt-0.5 text-xs text-slate-300">{entry.note}</p>
                )}
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {formatDateTime(entry.changedAt)} • {entry.role}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
