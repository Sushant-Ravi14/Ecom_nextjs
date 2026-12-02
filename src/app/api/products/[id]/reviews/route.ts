import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { NotFoundError } from "@/lib/errors";
import { getProductById } from "@/lib/services/product.service";
import { getProductReviews } from "@/lib/services/review.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);
    if (!product) {
      throw new NotFoundError("Product not found");
    }

    const reviews = await getProductReviews(id);
    return NextResponse.json(
      {
        rating: product.rating,
        numReviews: product.numReviews,
        reviews,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
