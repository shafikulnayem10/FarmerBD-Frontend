import { z } from "zod";
import { BD_LOCATIONS } from "@/lib/locations";

type Translate = (en: string, bn: string) => string;


export function profileSchema(t: Translate) {
  const max = (limit: number) => t(`At most ${limit} characters`, `সর্বোচ্চ ${limit} অক্ষর`);

  return z
    .object({
      farmName: z.string().trim().min(2, t("Enter at least 2 characters", "কমপক্ষে ২ অক্ষর লিখুন")).max(100, max(100)),
      division: z.string().min(1, t("Select a division", "বিভাগ বাছাই করুন")),
      district: z.string().min(1, t("Select a district", "জেলা বাছাই করুন")),
      upazila: z.string().trim().max(100, max(100)),
      addressLine: z.string().trim().max(255, max(255)),
      farmSizeAcres: z
        .string()
        .trim()
        .refine(
          (value) => value === "" || (/^\d+(\.\d{1,2})?$/.test(value) && Number(value) >= 0.01 && Number(value) <= 100000),
          t("Enter a number from 0.01 to 100000, up to 2 decimals", "০.০১ থেকে ১০০০০০ এর মধ্যে সংখ্যা দিন, দশমিকে সর্বোচ্চ ২ ঘর"),
        )
        .transform((value) => (value === "" ? null : Number(value))),
      primaryCrops: z
        .string()
        .transform((value) => value.split(",").map((crop) => crop.trim()).filter(Boolean))
        .pipe(z.array(z.string().max(50, max(50))).max(20, t("At most 20 crops", "সর্বোচ্চ ২০টি ফসল"))),
      bio: z.string().trim().max(1000, max(1000)),
    })
    .refine((value) => BD_LOCATIONS[value.division]?.includes(value.district), {
      path: ["district"],
      message: t("This district is not in the selected division", "এই জেলাটি বাছাই করা বিভাগে নেই"),
    });
}


export type ProfileFormValues = z.input<ReturnType<typeof profileSchema>>;