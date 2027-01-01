import { z } from "zod";

type Translate = (en: string, bn: string) => string;

// The same rules as the backend's settings DTOs.

/** A number typed into a text field. It becomes a real number after validation. */
function numberField(t: Translate, min: number, max: number, decimals = 2) {
  const pattern = decimals ? /^\d+(\.\d{1,2})?$/ : /^\d+$/;
  return z
    .string()
    .trim()
    .refine(
      (value) => pattern.test(value) && Number(value) >= min && Number(value) <= max,
      decimals
        ? t(`Enter a number from ${min} to ${max}, up to 2 decimals`, `${min} থেকে ${max} এর মধ্যে সংখ্যা দিন, দশমিকে সর্বোচ্চ ২ ঘর`)
        : t(`Enter a whole number from ${min} to ${max}`, `${min} থেকে ${max} এর মধ্যে পূর্ণ সংখ্যা দিন`),
    )
    .transform(Number);
}

const yesNo = z.string().transform((value) => value === "yes");

export function categorySchema(t: Translate) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, t("Enter at least 2 characters", "কমপক্ষে ২ অক্ষর লিখুন"))
      .max(100, t("At most 100 characters", "সর্বোচ্চ 100 অক্ষর")),
    isActive: yesNo,
  });
}

export function fuelPriceSchema(t: Translate) {
  return z.object({
    fuelType: z.string(),
    pricePerLiter: numberField(t, 0.01, 10000),
    effectiveFrom: z.iso.date(t("Select a date", "তারিখ বাছাই করুন")),
  });
}

export function deliverySettingsSchema(t: Translate) {
  return z.object({
    mileageKmPerLiter: numberField(t, 0.1, 1000),
    operatingFactor: numberField(t, 0.1, 100),
    roadDistanceFactor: numberField(t, 1, 5),
    baseFare: numberField(t, 0, 100000),
    minFare: numberField(t, 0, 100000),
  });
}

export function planSchema(t: Translate, isFree: boolean) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, t("Required", "আবশ্যক"))
      .max(100, t("At most 100 characters", "সর্বোচ্চ 100 অক্ষর")),
    priceBdt: numberField(t, 0, 500000),
    durationDays: isFree ? z.string().transform(() => undefined) : numberField(t, 1, 365, 0),
    features: z
      .string()
      .transform((value) => value.split("\n").map((line) => line.trim()).filter(Boolean))
      .pipe(
        z
          .array(z.string().max(200, t("At most 200 characters in a line", "এক লাইনে সর্বোচ্চ 200 অক্ষর")))
          .max(20, t("At most 20 features", "সর্বোচ্চ ২০টি সুবিধা")),
      ),
    isActive: yesNo,
  });
}
