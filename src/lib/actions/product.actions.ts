"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { productSchema, type ProductInput } from "@/lib/validations/product.schema";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import { actionFailure, type ActionResult } from "./action-result";

export async function createProductAction(
  input: ProductInput
): Promise<ActionResult<{ id: string }>> {
  let createdCategory: string | null = null;

  try {
    await requireAdmin();
    const parsed = productSchema.parse(input);
    const created = await createProduct(parsed);
    createdCategory = created.category;
  } catch (error) {
    return actionFailure(error);
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/categories/${encodeURIComponent(createdCategory)}`);
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function updateProductAction(
  productId: string,
  input: ProductInput
): Promise<ActionResult<{ id: string }>> {
  let updatedCategory: string | null = null;

  try {
    await requireAdmin();
    const parsed = productSchema.parse(input);
    const updated = await updateProduct(productId, parsed);
    updatedCategory = updated.category;
  } catch (error) {
    return actionFailure(error);
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${productId}`);
  revalidatePath(`/categories/${encodeURIComponent(updatedCategory)}`);
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function deleteProductAction(
  productId: string
): Promise<ActionResult<{ softDeleted: boolean }>> {
  try {
    await requireAdmin();
    const result = await deleteProduct(productId);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: result.softDeleted
        ? "Product archived (hidden from storefront) to preserve order history."
        : "Product permanently deleted.",
      data: { softDeleted: result.softDeleted },
    };
  } catch (error) {
    return actionFailure(error);
  }
}
