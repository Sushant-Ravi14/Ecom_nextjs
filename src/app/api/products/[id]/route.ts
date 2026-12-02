import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import { NotFoundError } from "@/lib/errors";
import {
  productPatchSchema,
  productSchema,
} from "@/lib/validations/product.schema";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/services/product.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);
    if (!product) {
      throw new NotFoundError("Product not found");
    }
    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const raw = await parseJsonBody(request);
    const parsed = productSchema.parse(raw);
    const updated = await updateProduct(id, parsed);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath(`/categories/${encodeURIComponent(updated.category)}`);

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const raw = await parseJsonBody(request);
    const parsed = productPatchSchema.parse(raw);
    const updated = await updateProduct(id, parsed);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath(`/categories/${encodeURIComponent(updated.category)}`);

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const result = await deleteProduct(id);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
