import type { AuthUser } from "@/types/api";

export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

export type AdminUser = AuthUser;

/** The farm fields are empty until the farmer fills in the profile. */
export interface AdminFarmer {
  id: string;
  fullName: string;
  phone: string;
  farmName: string | null;
  district: string | null;
  upazila: string | null;
  addressLine: string | null;
  farmSizeAcres: number | string | null;
  primaryCrops: string[] | null;
  verificationStatus: VerificationStatus;
}

export interface AdminTransporter {
  id: string;
  fullName: string;
  phone: string;
  vehicleType: string;
  vehicleNumber: string;
  capacityKg: number | string;
  licenseNumber: string;
  serviceDistricts: string[];
  verificationStatus: VerificationStatus;
  rejectionReason: string | null;
}
