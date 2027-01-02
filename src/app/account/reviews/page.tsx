import type { Metadata } from "next";
import { MyReviews } from "@/features/buyer/MyReviews";

export const metadata: Metadata = { title: "My reviews | FarmerBD" };

export default function MyReviewsPage() {
  return <MyReviews />;
}
