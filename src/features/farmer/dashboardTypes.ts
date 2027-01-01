

export interface TopProduct {
  productId: string;
  name: string;
  revenue: number;
  quantity: number;
  orders: number;
}

export interface AnalyticsOverview {
  tier: "FREE" | "PREMIUM";
  sales: { revenue: number; orders: number; quantity: number; averageOrderValue: number };
  pendingOrders: number;
  topProducts: TopProduct[];
  lowStock: { productId: string; name: string; unit: string; stock: number; threshold: number | null }[];
  rating: { average: number | null; count: number };
}
