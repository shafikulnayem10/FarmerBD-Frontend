// Shapes of the admin endpoints used on the dashboard.
import type { Role } from "@/types/api";

/** GET /admin/dashboard */
export interface AdminDashboard {
  usersByRole: Record<Role, number>;
  ordersByStatus: Record<string, number>;
  pendingVerifications: { farmers: number; transporters: number };
}

/** GET /admin/analytics/platform (last 30 days by default) */
export interface PlatformAnalytics {
  orders: { total: number; completedGoodsValue: number; sellingFarmers: number; buyingBuyers: number };
  platformRevenue: { amount: number };
}

/** GET /admin/reports/orders?groupBy=month */
export interface MonthlyOrdersReport {
  rows: { period: string; orders: number | string }[];
}

export interface AdminPayment {
  id: string;
  tranId: string;
  amount: number | string;
  validatedAmount: number | string | null;
  onHold: boolean;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  totalAmount: number | string;
  pickupDistrict: string;
  delivery: { status: string; failureReason: string | null } | null;
}

export interface ProductReport {
  id: string;
  reason: string;
  product: { name: string } | null;
}

export interface AvailableDriver {
  id: string;
  fullName: string;
  vehicleType: string;
}
