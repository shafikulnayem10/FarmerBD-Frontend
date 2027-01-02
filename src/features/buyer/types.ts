export type ProductUnit = "KG" | "MAUND" | "DOZEN" | "PIECE" | "LITER";

export interface PublicProduct {
  id: string;
  name: string;
  description: string | null;
  unit: ProductUnit;
  pricePerUnit: number;
  availableQuantity: number;
  minOrderQuantity: number;
  harvestDate: string | null;
  availableFrom: string | null;
  status: "ACTIVE" | "OUT_OF_STOCK";
  ratingAvg: number;
  ratingCount: number;
  primaryImageUrl: string | null;
  category: { id: string; name: string; slug: string } | null;
  farmer: ProductFarmer | null;
  createdAt: string;
}

export interface ProductFarmer {
  id: string;
  farmName: string | null;
  district: string | null;
  upazila: string | null;
  verified: boolean;
}

export interface PublicFarmer {
  id: string;
  farmName: string | null;
  division: string | null;
  district: string | null;
  upazila: string | null;
  farmSizeAcres: number | null;
  primaryCrops: string[];
  bio: string | null;
  profileImageUrl: string | null;
  verified: boolean;
  memberSince: string;
  productCount: number;
  reviewCount: number;
  ratingAvg: number | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface ProductDetails extends PublicProduct {
  images: { id: string; url: string; thumbnailUrl: string; isPrimary: boolean }[];
  /** averagePrice is null when there are fewer than 2 listings */
  priceComparison: { averagePrice: number | null; listingCount: number };
}

export interface ProductReview {
  id: string;
  rating: number;
  comment: string | null;
  reviewer: string;
  verifiedPurchase: boolean;
  edited: boolean;
  createdAt: string;
}

export type BuyerType = "INDIVIDUAL" | "RETAILER" | "RESTAURANT" | "WHOLESALER";

/** GET and PATCH /buyers/me */
export interface BuyerProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  buyerType: BuyerType;
  businessName: string | null;
}

/** One item of GET /buyers/me/addresses */
export interface DeliveryAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  division: string;
  district: string;
  upazila: string;
  addressLine: string;
  isDefault: boolean;
}

export type UnavailableReason = "NO_LONGER_AVAILABLE" | "OUT_OF_STOCK" | "BELOW_MIN_ORDER" | "INSUFFICIENT_STOCK";

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  unit: ProductUnit;
  pricePerUnit: number;
  quantity: number;
  lineTotal: number;
  minOrderQuantity: number;
  availableQuantity: number;
  isAvailable: boolean;
  unavailableReason: UnavailableReason | null;
}

/** Items of one farmer. Every farmer has an own delivery fee. */
export interface CartGroup {
  farmerId: string;
  farmName: string | null;
  farmerDistrict: string | null;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number | null;
  deliveryDistanceKm: number | null;
  /** Filled when the fee could not be calculated */
  deliveryErrorCode: string | null;
  deliveryMessage: string | null;
}

/** GET /cart, and the answer of every cart change */
export interface Cart {
  id: string;
  addressId: string | null;
  groups: CartGroup[];
  itemsTotal: number;
  /** null when a delivery fee is not known */
  deliveryTotal: number | null;
  grandTotal: number | null;
  unavailableCount: number;
}

export type OrderStatus =
  | "PAYMENT_PENDING"
  | "PENDING"
  | "ACCEPTED"
  | "PREPARING"
  | "READY_FOR_PICKUP"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED"
  | "REJECTED";

/** The two ways a buyer can choose */
export type PaymentMethod = "CASH_ON_DELIVERY" | "STRIPE";

export type OrderPaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED" | "REFUND_PENDING" | "REFUNDED";

/** GET /orders/:id, and one item of GET /buyers/me/orders */
export interface BuyerOrder {
  id: string;
  orderNumber: string;
  checkoutGroupId: string;
  status: OrderStatus;
  farmName: string | null;
  deliveryFee: number;
  deliveryDistanceKm: number | null;
  totalAmount: number;
  paymentMethod: PaymentMethod | "SSLCOMMERZ";
  paymentStatus: OrderPaymentStatus;
  rejectionReason: string | null;
  cancellationReason: string | null;
  items: {
    id: string;
    productId: string;
    productName: string;
    unit: ProductUnit;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
  /** The newest delivery. null until a transporter is assigned. */
  delivery: {
    status: "ASSIGNED" | "PICKED_UP" | "IN_TRANSIT" | "DELIVERED" | "FAILED";
    transporterName: string | null;
    vehicleType: string | null;
    assignedAt: string;
    pickedUpAt: string | null;
    deliveredAt: string | null;
  } | null;
  createdAt: string;
}

/** One item of GET /buyers/me/reviewable-items */
export interface ReviewableItem {
  orderItemId: string;
  productName: string;
  orderId: string;
  orderNumber: string;
}

/** One item of GET /buyers/me/reviews */
export interface MyReview {
  id: string;
  productId: string;
  productName: string | null;
  rating: number;
  comment: string | null;
  status: "VISIBLE" | "HIDDEN";
  createdAt: string;
}

export type ReportReason =
  | "INCORRECT_INFO"
  | "MISLEADING_PRICE"
  | "FAKE_OR_DUPLICATE"
  | "SUSPICIOUS_SELLER"
  | "INAPPROPRIATE_CONTENT"
  | "QUALITY_CONCERN"
  | "OTHER";

/** One item of GET /buyers/me/product-reports */
export interface ProductReport {
  id: string;
  productName: string | null;
  reason: ReportReason;
  status: "PENDING" | "UNDER_REVIEW" | "RESOLVED" | "REJECTED";
  createdAt: string;
}

/** One item of GET /orders/:id/timeline */
export interface OrderEvent {
  toStatus: OrderStatus;
  reason: string | null;
  at: string;
}

/** One item of GET /buyers/me/checkout-groups */
export interface CheckoutGroup {
  id: string;
  groupNumber: string;
  paymentMethod: PaymentMethod | "SSLCOMMERZ";
  paymentStatus: "UNPAID" | "PENDING" | "PAID" | "FAILED" | "EXPIRED";
  grandTotal: number;
}

/** POST /checkout-groups/:id/pay. gatewayUrl is the Stripe page, or null if Stripe did not answer. */
export interface PaymentStart {
  gatewayUrl: string | null;
}

/** One checkout makes one order for every farmer. */
export interface CheckoutResult {
  checkoutGroup: CheckoutGroup;
  orders: BuyerOrder[];
  /** The newest try to pay online. null for cash on delivery. */
  payment: (PaymentStart & { status: string; onHold?: boolean }) | null;
}

/** GET /reports/me/purchases */
export interface PurchasesAnswer {
  window: { from: string; to: string };
  summary: {
    orders: number;
    total: number;
    byStatus: { status: OrderStatus; orders: number; total: number }[];
  };
  /** One row for every day or month that has an order. period is the first day, like "2026-12-01". */
  rows: { period: string; orders: number; total: number }[];
}

/** One item of GET /wishlist. A product that is not public any more has only a name. */
export type WishlistItem =
  | {
      productId: string;
      available: true;
      product: {
        name: string;
        unit: ProductUnit;
        pricePerUnit: number;
        inStock: boolean;
        primaryImageUrl: string | null;
        farmer: { farmName: string | null; district: string | null };
      };
    }
  | { productId: string; available: false; product: { name: string } };

/** GET /products/compare?ids=a,b */
export interface CompareAnswer {
  products: PublicProduct[];
  /** Ids of products that are not public any more */
  unavailable: string[];
}
