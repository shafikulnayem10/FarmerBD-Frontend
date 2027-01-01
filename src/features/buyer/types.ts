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
