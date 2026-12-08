"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteProductAction } from "@/lib/actions/product.actions";

export function AdminDeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleDelete() {
    if (pending) return;
    if (
      !window.confirm(
        `Delete or archive "${productName}"? Products with existing orders will be soft-archived.`
      )
    ) {
      return;
    }

    setPending(true);
    const res = await deleteProductAction(productId);
    setPending(false);

    if (!res.success) {
      window.alert(res.message);
      return;
    }
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={pending}
      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
    >
      <Trash2 className="h-3.5 w-3.5" />
      {pending ? "..." : "Delete"}
    </button>
  );
}
