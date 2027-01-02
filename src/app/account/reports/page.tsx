import type { Metadata } from "next";
import { MyReports } from "@/features/buyer/MyReports";

export const metadata: Metadata = { title: "My product reports | FarmerBD" };

export default function MyReportsPage() {
  return <MyReports />;
}
