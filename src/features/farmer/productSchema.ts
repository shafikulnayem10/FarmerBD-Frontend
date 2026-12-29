import { z } from "zod";

type Translate = (en: string, bn: string) => string;

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export const UNIT_OPTIONS = ["KG", "MAUND", "DOZEN", "PIECE", "LITER"] as const;


export function productSchema(t: Translate) {
  const max = (limit: number) => t(`At most ${limit} characters`, `সর্বোচ্চ ${limit} অক্ষর`);

 
  const number = (min: number, decimals: number) => {
    const pattern = new RegExp(`^\\d+(\\.\\d{1,${decimals}})?$`);
    return z
      .string()
      .trim()
      .refine(
        (value) => pattern.test(value) && Number(value) >= min && Number(value) <= 1000000,
        t(
          `Enter a number from ${min} to 1000000, up to ${decimals} decimals`,
          `${min} থেকে ১০০০০০০ এর মধ্যে সংখ্যা দিন, দশমিকে সর্বোচ্চ ${decimals} ঘর`,
        ),
      )
      .transform(Number);
  };

  const optionalDate = z.string().transform((value) => value || null);

  return z.object({
    name: z.string().trim().min(3, t("Enter at least 3 characters", "কমপক্ষে ৩ অক্ষর লিখুন")).max(150, max(150)),
    categoryId: z.string().min(1, t("Select a category", "ক্যাটাগরি বাছাই করুন")),
    unit: z.enum(UNIT_OPTIONS, t("Select a unit", "একক বাছাই করুন")),
    pricePerUnit: number(0.01, 2),
    availableQuantity: number(0, 3),
    minOrderQuantity: number(0.001, 3),
   
    lowStockThreshold: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || (/^\d+(\.\d{1,3})?$/.test(value) && Number(value) <= 1000000),
        t("Enter a number from 0 to 1000000", "০ থেকে ১০০০০০০ এর মধ্যে সংখ্যা দিন"),
      )
      .transform((value) => (value === "" ? null : Number(value))),
    harvestDate: optionalDate,
    availableFrom: optionalDate,
    description: z.string().trim().max(2000, max(2000)),
  });
}

export type ProductFormValues = z.input<ReturnType<typeof productSchema>>;
export type ProductValues = z.output<ReturnType<typeof productSchema>>;