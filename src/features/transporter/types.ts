export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

/** GET /transporters/me. The vehicle fields are empty until the driver fills in the profile. */
export interface TransporterProfile {
  vehicleType: string | null;
  vehicleNumber: string | null;
  capacityKg: number | string | null;
  licenseNumber: string | null;
  baseDistrict: string | null;
  serviceDistricts: string[] | null;
  availability: string;
  verificationStatus: VerificationStatus;
  rejectionReason?: string | null;
}

export const VEHICLES: Record<string, { en: string; bn: string }> = {
  PICKUP: { en: "Pickup", bn: "পিকআপ" },
  TRUCK: { en: "Truck", bn: "ট্রাক" },
  COVERED_VAN: { en: "Covered van", bn: "কাভার্ড ভ্যান" },
};
