export interface Category {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

export interface FuelPrice {
  id: string;
  fuelType: string;
  pricePerLiter: number;
  /** "2026-12-01" */
  effectiveFrom: string;
}

export interface DeliverySettings {
  mileageKmPerLiter: number;
  operatingFactor: number;
  roadDistanceFactor: number;
  baseFare: number;
  minFare: number;
}

export interface SubscriptionPlan {
  id: string;
  code: string;
  name: string;
  tier: "FREE" | "PREMIUM";
  priceBdt: number;
  /** Empty for the FREE plan, which never expires. */
  durationDays: number | null;
  features: string[];
  isActive: boolean;
}
