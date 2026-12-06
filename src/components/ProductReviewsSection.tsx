import { getSessionUser } from "@/lib/auth-helpers";
import {
  getProductReviews,
  getUserReviewEligibility,
} from "@/lib/services/review.service";
import { ReviewSectionClient } from "./ReviewSectionClient";

export async function ProductReviewsSection({
  productId,
}: {
  productId: string;
}) {
  const user = await getSessionUser();
  const [reviews, eligibility] = await Promise.all([
    getProductReviews(productId),
    getUserReviewEligibility(user?.id, productId),
  ]);

  return (
    <ReviewSectionClient
      productId={productId}
      reviews={reviews}
      currentUserId={user?.id ?? null}
      canReview={eligibility.canReview}
      hasDeliveredOrder={eligibility.hasDeliveredOrder}
    />
  );
}
