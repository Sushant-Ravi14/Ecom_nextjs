import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePageAdmin } from "@/lib/auth-helpers";
import { AccessDenied } from "@/components/AccessDenied";
import { getProductById } from "@/lib/services/product.service";
import { updateProductAction } from "@/lib/actions/product.actions";
import { AdminProductForm } from "@/components/AdminProductForm";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = await requirePageAdmin(`/admin/products/${id}/edit`);
  if (!admin) return <AccessDenied />;

  const product = await getProductById(id, { includeInactive: true });
  if (!product) {
    notFound();
  }

  const boundUpdateAction = updateProductAction.bind(null, product.id);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs font-semibold text-indigo-400 hover:underline"
        >
          &larr; Back to Products
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-white">
          Edit Product: {product.name}
        </h1>
      </div>

      <AdminProductForm
        mode="edit"
        initialProduct={product}
        onSubmitAction={boundUpdateAction}
      />
    </div>
  );
}
