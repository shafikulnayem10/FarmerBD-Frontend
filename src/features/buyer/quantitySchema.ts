import { z } from "zod";
import { formatQuantity } from "@/features/buyer/format";

/** The same rules as the backend: up to 3 decimals, minimum order and stock. */
export function quantitySchema(t: (en: string, bn: string) => string, min: number, max: number, unit: string) {
  return z
    .string()
    .trim()
    .regex(/^\d{1,7}(\.\d{1,3})?$/, t("Enter a valid quantity.", "সঠিক পরিমাণ লিখুন।"))
    .transform(Number)
    .refine((value) => value >= min, {
      message: t(`Minimum order is ${formatQuantity(min)} ${unit}.`, `সর্বনিম্ন অর্ডার ${formatQuantity(min)} ${unit}।`),
      abort: true,
    })
    .refine(
      (value) => value <= max,
      t(`Only ${formatQuantity(max)} ${unit} available.`, `মাত্র ${formatQuantity(max)} ${unit} আছে।`),
    );
}
