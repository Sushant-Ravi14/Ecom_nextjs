import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requirePageUser } from "@/lib/auth-helpers";
import { getOrderByIdForViewer } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/format";
import { ClearLocalCartOnSuccess } from "@/components/ClearLocalCartOnSuccess";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requirePageUser(`/orders/${id}/success`);
  const order = await getOrderByIdForViewer(id, user.id, user.role);

  if (!order) {
    notFound();
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-8">
      <ClearLocalCartOnSuccess userId={user.id} />

      <div className="flex flex-col items-center text-center">
        <div className="rounded-full bg-emerald-100 p-3 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Order Placed Successfully!
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Order Number:{" "}
          <span className="font-mono font-bold text-slate-900">
            {order.orderNumber}
          </span>
        </p>
        <span className="mt-3 rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
          Status: Pending
        </span>
      </div>

      <div className="mt-8 grid gap-6 border-t border-slate-200 pt-6 md:grid-cols-2">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Items
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {order.items.map((item, idx) => (
              <li key={idx} className="flex justify-between text-slate-700">
                <span>
                  {item.name} ({item.variant}) &times; {item.quantity}
                </span>
                <span className="font-semibold text-slate-900">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
            <span>Total (Cash on Delivery)</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Delivery Address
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
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href={`/orders/${order.id}`}
          className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View Order Details
        </Link>
        <Link
          href="/products"
          className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
