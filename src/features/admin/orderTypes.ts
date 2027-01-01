// Shapes of GET /admin/orders, /admin/orders/:id and /admin/deliveries.
import type { AdminOrder } from "@/features/admin/dashboardTypes";
import type { ProductUnit } from "@/features/buyer/types";

export interface OrderRow extends Omit<AdminOrder, "delivery"> {
  status: string;
  farmName: string | null;
  paymentMethod: string;
  paymentStatus: string;
  shipping: { recipientName: string };
  delivery: { status: string; failureReason: string | null; transporterName: string | null } | null;
}

export interface OrderEvent {
  toStatus: string;
  reason: string | null;
  at: string;
}

export interface OrderDetail extends OrderRow {
  deliveryFee: number;
  items: { id: string; productName: string; unit: ProductUnit; unitPrice: number; quantity: number }[];
  timeline: OrderEvent[];
}

export interface AdminDelivery {
  id: string;
  orderId: string;
  orderNumber: string;
  transporterName?: string;
  status: string;
  pickupDistrict: string;
  dropDistrict: string;
  fareAmount: number;
}
