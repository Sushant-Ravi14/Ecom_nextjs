import { requirePageUser } from "@/lib/auth-helpers";
import { getUserCart } from "@/lib/services/cart.service";
import { CheckoutClient } from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requirePageUser("/checkout");
  const cartItems = await getUserCart(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review your items from your synced cart and enter delivery details.
        </p>
      </div>
      <CheckoutClient
        items={cartItems}
        defaultFullName={user.name || ""}
      />
    </div>
  );
}
