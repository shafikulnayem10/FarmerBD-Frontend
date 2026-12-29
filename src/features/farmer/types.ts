// Farmer module data shapes.

export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface FarmerProfile {
  id: string;
  userId: string;
  farmName: string | null;
  division: string | null;
  district: string | null;
  upazila: string | null;
  addressLine: string | null;
  farmSizeAcres: number | null;
  primaryCrops: string[];
  bio: string | null;
  profileImageUrl: string | null;
  verificationStatus: VerificationStatus;
  profileComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProductStatus = "DRAFT" | "ACTIVE" | "OUT_OF_STOCK" | "ARCHIVED";

export type ProductUnit = "KG" | "MAUND" | "DOZEN" | "PIECE" | "LITER";

export interface FarmerProduct {
  id: string;
  name: string;
  description: string | null;
  categoryId: string;
  unit: ProductUnit;
  pricePerUnit: number;
  availableQuantity: number;
  minOrderQuantity: number;
  lowStockThreshold: number | null;
  lowStock: boolean;
  harvestDate: string | null;
  availableFrom: string | null;
  status: ProductStatus;
  moderationStatus: "VISIBLE" | "BLOCKED";
  moderationReason: string | null;
  primaryImageUrl: string | null;
}