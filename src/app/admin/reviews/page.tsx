import Link from "next/link";
import { Star } from "lucide-react";
import { requirePageAdmin } from "@/lib/auth-helpers";
import { AccessDenied } from "@/components/AccessDenied";
import { getAdminReviewsList } from "@/lib/services/admin.service";
import { formatDateTime } from "@/lib/format";
import { AdminDeleteReviewButton } from "@/components/AdminDeleteReviewButton";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const admin = await requirePageAdmin("/admin/reviews");
  if (!admin) return <AccessDenied />;

  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const result = await getAdminReviewsList({ page, limit: 15 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Customer Reviews</h1>
        <p className="mt-1 text-sm text-slate-400">
          Moderate reviews and automatically recalculate product ratings.
        </p>
      </div>

      {result.reviews.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-sm text-slate-400">
          No customer reviews have been submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {result.reviews.map((rev) => (
            <div
              key={rev.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:items-start"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/products/${rev.productId}`}
                    className="text-sm font-bold text-indigo-300 hover:underline"
                  >
                    {rev.productName}
                  </Link>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-300">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {rev.rating}/5
                  </span>
                </div>
                <p className="text-sm text-slate-200">{rev.comment}</p>
                <p className="text-xs text-slate-400">
                  By {rev.userName} ({rev.userEmail}) •{" "}
                  {formatDateTime(rev.createdAt)}
                </p>
              </div>

              <div className="shrink-0">
                <AdminDeleteReviewButton reviewId={rev.id} />
              </div>
            </div>
          ))}
        </div>
      )}

      {result.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            Page {result.page} of {result.totalPages} ({result.total} reviews)
          </span>
          <div className="flex gap-2">
            {result.page > 1 && (
              <Link
                href={`/admin/reviews?page=${result.page - 1}`}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200 hover:bg-slate-800"
              >
                Previous
              </Link>
            )}
            {result.page < result.totalPages && (
              <Link
                href={`/admin/reviews?page=${result.page + 1}`}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200 hover:bg-slate-800"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
