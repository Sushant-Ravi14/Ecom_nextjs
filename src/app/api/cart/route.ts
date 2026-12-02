import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import { cartPutSchema } from "@/lib/validations/cart.schema";
import {
  getUserCart,
  replaceUserCart,
  syncAndMergeCart,
} from "@/lib/services/cart.service";

export async function GET() {
  try {
    const user = await requireUser();
    const items = await getUserCart(user.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    const raw = await parseJsonBody(request);
    const parsed = cartPutSchema.parse(raw);

    const items =
      parsed.mode === "merge"
        ? await syncAndMergeCart(user.id, parsed.items)
        : await replaceUserCart(user.id, parsed.items);

    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
