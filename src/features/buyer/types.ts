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