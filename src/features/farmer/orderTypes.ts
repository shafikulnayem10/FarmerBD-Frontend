
import type { ProductUnit } from "@/features/farmer/types";

export type OrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "PREPARING"
  | "READY_FOR_PICKUP"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED"
  | "REJECTED";

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  unit: ProductUnit;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface FarmerOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  paymentMethod: "CASH_ON_DELIVERY" | "STRIPE" | "SSLCOMMERZ";
  paymentStatus: string;
  
  shipping: { recipientName: string; upazila: string; district: string; division: string };
  note: string | null;
  rejectionReason: string | null;
  cancellationReason: string | null;
  items: OrderItem[];
  delivery: { status: string; transporterName: string | null; failureReason: string | null } | null;
  createdAt: string;
}