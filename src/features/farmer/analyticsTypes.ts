export type DemandClass = "HIGH" | "MODERATE" | "LOW";

export interface InventoryInsight {
  products: {
    productId: string;
    name: string;
    unit: string;
    stock: number;
    flags: string[];
  }[];
}

export interface SalesInsight {
  series: { bucket: string; revenue: number; orders: number; quantity: number }[];
}

export interface ProductInsight {
  products: { productId: string; name: string; revenue: number; demandClass: DemandClass }[];
}

export interface PriceTrend {
  latestMedianPrice: number | null;
  yourProducts: { productId: string; name: string; price: number }[];
}

export interface Recommendations {
  recommendations: { ruleId: string; productId: string; productName: string; message: string; messageBn: string }[];
}

export interface ReviewInsight {
  tier: "FREE" | "PREMIUM";
  average: number | null;
  total: number;
  distribution?: Record<"1" | "2" | "3" | "4" | "5", number>;
  positivePct?: number;
}

export interface ProductReview {
  id: string;
  rating: number;
  comment: string | null;
  reviewer: string;
}

export interface DemandInsight {
  products: { productId: string; name: string; demandClass: DemandClass; demandQuantity: number }[];
}

export interface SeasonInsight {
  category: {
    status: "OK" | "INSUFFICIENT_HISTORY";
    monthsOfData: number;
    index: { month: number; index: number | null }[] | null;
  } | null;
}
