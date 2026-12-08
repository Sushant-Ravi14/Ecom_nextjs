import Link from "next/link";
import { requirePageAdmin } from "@/lib/auth-helpers";
import { AccessDenied } from "@/components/AccessDenied";
import { AdminProductForm } from "@/components/AdminProductForm";
import { createProductAction } from "@/lib/actions/product.actions";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  const admin = await requirePageAdmin("/admin/products/new");
  if (!admin) return <AccessDenied />;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs font-semibold text-indigo-400 hover:underline"
        >
          &larr; Back to Products
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-white">Add New Product</h1>
      </div>

      <AdminProductForm mode="create" onSubmitAction={createProductAction} />
    </div>
  );
}
