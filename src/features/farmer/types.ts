// Farmer module data shapes. Field names match GET /farmers/me in the backend.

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