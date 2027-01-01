import { Skeleton } from "@/components/Skeleton";
import { ReviewList } from "@/features/buyer/ReviewList";
import { serverGet } from "@/features/buyer/server";
import { T } from "@/features/buyer/T";
import type { ProductReview } from "@/features/buyer/types";
import type { ApiResult } from "@/lib/api";

export async function ProductReviews({ productId }: Readonly<{ productId: string }>) {
  const path = `/products/${productId}/reviews?limit=5`;
  let result: ApiResult<ProductReview[]>;
  try {
    result = await serverGet<ProductReview[]>(path);
  } catch {
    return (
      <p role="alert" className="text-sm text-danger">
        <T en="Could not load the reviews. Refresh the page to try again." bn="রিভিউ আনা যায়নি। পেজটি রিফ্রেশ করুন।" />
      </p>
    );
  }

  if (result.data.length === 0) {
    return (
      <p className="text-sm text-muted">
        <T en="No reviews yet." bn="এখনো কোনো রিভিউ নেই।" />
      </p>
    );
  }
  return <ReviewList path={path} first={result.data} total={result.meta?.total ?? result.data.length} />;
}

export function ReviewsSkeleton() {
  return (
    <div role="status" className="animate-pulse">
      <span className="sr-only">
        <T en="Loading reviews..." bn="রিভিউ লোড হচ্ছে..." />
      </span>
      <Skeleton className="h-[99px]" />
    </div>
  );
}