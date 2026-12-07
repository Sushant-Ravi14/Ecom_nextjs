import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { requirePageUser } from "@/lib/auth-helpers";
import { getOrderByIdForViewer } from "@/lib/services/order.service";
import { ORDER_STATUS_META } from "@/lib/order-status";
import { formatDateTime, formatPrice } from "@/lib/format";
import { OrderStatusActionsClient } from "@/components/OrderStatusActionsClient";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requirePageUser(`/orders/${id}`);
  const order = await getOrderByIdForViewer(id, user.id, user.role);

  if (!order) {
    notFound();
  }

  const meta = ORDER_STATUS_META[order.status];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6">
        <div>
          <Link
            href="/orders"
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            &larr; Back to My Orders
          </Link>
          <h1 className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Placed on {formatDateTime(order.createdAt)} • Cash on Delivery
          </p>
        </div>

        <span
          className={`rounded-full border px-4 py-1.5 text-xs font-bold ${meta.badgeClass}`}
        >
          {meta.label}
        </span>
      </div>

      {/* User Status Actions driven by order-status.ts */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
          Order Actions
        </h2>
        <OrderStatusActionsClient
          orderId={order.id}
          currentStatus={order.status}
          deliveredAt={order.deliveredAt}
          viewerRole="USER"
        />
        {order.status !== "PENDING" &&
          order.status !== "CONFIRMED" &&
          order.status !== "DELIVERED" && (
            <p className="text-xs text-slate-500">
              No customer actions are available in {meta.label} status.
            </p>
          )}
      </div>

      {/* Items */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">Items Ordered</h2>
        <ul className="mt-4 divide-y divide-slate-100">
          {order.items.map((item, idx) => (
            <li
              key={`${item.productId}-${item.variant}-${idx}`}
              className="flex items-center gap-4 py-4"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/products/${item.productId}`}
                  className="text-sm font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-slate-500">
                  Variant: {item.variant} • Qty: {item.quantity} &times;{" "}
                  {formatPrice(item.price)}
                </p>
              </div>
              <p className="text-sm font-bold text-slate-900">
                {formatPrice(item.price * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
          <div className="flex justify-between text-slate-600">
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between text-slate-600">
            <dt>Shipping Fee</dt>
            <dd>
              {order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
            <dt>Total (COD)</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </div>

      {/* Address & Status History */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">
            Shipping Address
          </h2>
          <div className="mt-3 space-y-1 text-sm text-slate-600">
            <p className="font-semibold text-slate-900">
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

        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">
            Status Timeline
          </h2>
          <ol className="mt-4 space-y-4">
            {order.statusHistory.map((entry, idx) => (
              <li key={idx} className="border-l-2 border-slate-200 pl-4">
                <p className="text-xs font-bold uppercase text-slate-900">
                  {ORDER_STATUS_META[entry.status]?.label ?? entry.status}
                </p>
                {entry.note && (
                  <p className="mt-0.5 text-xs text-slate-600">{entry.note}</p>
                )}
                <p className="mt-0.5 text-[11px] text-slate-400">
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
