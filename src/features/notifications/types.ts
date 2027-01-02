import type { Role } from "@/types/api";

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  resourceType: string | null;
  resourceId: string | null;
  isRead: boolean;
  createdAt: string;
}

export function notificationLink({ resourceType, resourceId }: AppNotification, role: Role): string | null {
  if (role === "FARMER") {
    if (resourceType === "ORDER" && resourceId) return `/farmer/orders/${resourceId}`;
    if (resourceType === "PRODUCT" && resourceId) return `/farmer/products/${resourceId}`;
    if (resourceType === "FARMER_PROFILE") return "/farmer/profile";
    if (resourceType === "SUBSCRIPTION") return "/farmer/subscription";
  }
  if (role === "BUYER" && resourceType === "ORDER" && resourceId) return `/orders/${resourceId}`;
  if (role === "BUYER" && resourceType === "CHECKOUT_GROUP" && resourceId) return `/payment/result?id=${resourceId}`;
  if (role === "ADMIN") {
    if (resourceType === "ORDER" && resourceId) return `/admin/orders/${resourceId}`;
    if (resourceType === "PRODUCT_REPORT" && resourceId) return `/admin/product-reports/${resourceId}`;
    if (resourceType === "DELIVERY") return "/admin/deliveries";
    if (resourceType === "PAYMENT" && resourceId) return `/admin/payments/${resourceId}`;
  }
  return null;
}
