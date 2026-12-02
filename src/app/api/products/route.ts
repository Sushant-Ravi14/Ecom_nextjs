import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import { productSchema } from "@/lib/validations/product.schema";
import { createProduct, listProducts } from "@/lib/services/product.service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");

    const result = await listProducts({
      search: searchParams.get("search") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      subCategory: searchParams.get("subCategory") ?? undefined,
      brand: searchParams.get("brand") ?? undefined,
      minPrice: minPriceParam ? Number(minPriceParam) : undefined,
      maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
      sort: searchParams.get("sort") ?? undefined,
      page: Number(searchParams.get("page")) || 1,
      limit: Number(searchParams.get("limit")) || 12,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const raw = await parseJsonBody(request);
    const parsed = productSchema.parse(raw);
    const created = await createProduct(parsed);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/categories/${encodeURIComponent(created.category)}`);

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
