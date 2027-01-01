// Shapes of the admin product, stock log, product report and review endpoints.
import type { ProductUnit } from "@/features/buyer/types";

export interface AdminProduct {
  id: string;
  name: string;
  status: string;
  moderationStatus: "VISIBLE" | "BLOCKED";
  pricePerUnit: number;
  unit: ProductUnit;
  farmer: { farmName: string | null } | null;
}

export interface StockLog {
  id: string;
  newQuantity: number;
  change: number;
  reason: string;
  /** ORDER, CHECKOUT_GROUP or MANUAL */
  referenceType: string | null;
  referenceId: string | null;
  createdAt: string;
}

export interface AdminReport {
  id: string;
  reason: string;
  status: string;
  product: { name: string } | null;
}

export interface AdminReportDetail extends AdminReport {
  description: string | null;
  adminNote: string | null;
  actionTaken: string | null;
  createdAt: string;
  reporter: { fullName?: string };
}

export interface AdminReview {
  id: string;
  productName: string | null;
  rating: number;
  comment: string | null;
  status: "VISIBLE" | "HIDDEN";
}
