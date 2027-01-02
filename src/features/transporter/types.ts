export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

/** GET /transporters/me. A new driver has no vehicle fields and no availability until the profile is saved. */
export interface TransporterProfile {
  vehicleType?: string;
  vehicleNumber?: string;
  capacityKg?: number;
  licenseNumber?: string;
  baseDistrict?: string;
  serviceDistricts?: string[];
  availability?: string;
  verificationStatus: VerificationStatus | null;
  rejectionReason?: string | null;
}

export const VEHICLES: Record<string, { en: string; bn: string }> = {
  PICKUP: { en: "Pickup", bn: "পিকআপ" },
  TRUCK: { en: "Truck", bn: "ট্রাক" },
  COVERED_VAN: { en: "Covered van", bn: "কাভার্ড ভ্যান" },
};
