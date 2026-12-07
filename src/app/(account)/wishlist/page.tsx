import { requirePageUser } from "@/lib/auth-helpers";
import { WishlistClient } from "@/components/WishlistClient";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  await requirePageUser("/wishlist");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>
        <p className="mt-1 text-sm text-slate-500">
          Saved products ready to move into your cart.
        </p>
      </div>
      <WishlistClient />
    </div>
  );
}
