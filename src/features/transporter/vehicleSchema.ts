import { z } from "zod";

type Translate = (en: string, bn: string) => string;

/** The same rules as the backend's UpsertTransporterProfileDto. */
export function vehicleSchema(t: Translate) {
  const text = z
    .string()
    .trim()
    .min(3, t("Enter at least 3 characters", "কমপক্ষে ৩ অক্ষর লিখুন"))
    .max(30, t("At most 30 characters", "সর্বোচ্চ ৩০ অক্ষর"));

  return z.object({
    vehicleType: z.string().min(1, t("Select a vehicle type", "গাড়ির ধরন বাছাই করুন")),
    vehicleNumber: text,
    capacityKg: z
      .string()
      .trim()
      .refine(
        (value) => /^\d+(\.\d{1,2})?$/.test(value) && Number(value) >= 1 && Number(value) <= 100000,
        t("Enter a number from 1 to 100000", "১ থেকে ১০০০০০ এর মধ্যে সংখ্যা দিন"),
      )
      .transform(Number),
    licenseNumber: text,
    baseDistrict: z.string().min(1, t("Select a district", "জেলা বাছাই করুন")),
    serviceDistricts: z.array(z.string()).min(1, t("Add at least one district", "অন্তত একটি জেলা যোগ করুন")),
  });
}

export type VehicleFormValues = z.input<ReturnType<typeof vehicleSchema>>;
