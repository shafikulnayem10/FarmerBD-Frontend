import { z } from "zod";

type Translate = (en: string, bn: string) => string;

/** The same rules as the backend's CreateTransporterDto. */
export function transporterSchema(t: Translate) {
  const required = t("Required", "আবশ্যক");
  const text = (limit: number) =>
    z.string().trim().min(1, required).max(limit, t(`At most ${limit} characters`, `সর্বোচ্চ ${limit} অক্ষর`));

  return z.object({
    fullName: text(100),
    phone: z
      .string()
      .transform((value) => value.replace(/[\s-]/g, "").replace(/^\+?88(?=01)/, ""))
      .pipe(z.string().regex(/^01[3-9]\d{8}$/, t("Use a number like 01712345678", "01712345678-এর মতো নম্বর লিখুন"))),
    email: text(150).pipe(z.email(t("Enter a valid email", "সঠিক ইমেইল লিখুন"))),
    password: z
      .string()
      .regex(/^(?=.*[A-Za-z])(?=.*\d).{8,72}$/, t("8+ characters with a letter and a number", "অক্ষর ও সংখ্যাসহ অন্তত ৮টি চিহ্ন")),
    vehicleType: z.string().min(1, required),
    vehicleNumber: text(30),
    capacityKg: z
      .string()
      .trim()
      .refine(
        (value) => /^\d+(\.\d{1,2})?$/.test(value) && Number(value) >= 1 && Number(value) <= 100000,
        t("Enter a number from 1 to 100000", "১ থেকে ১০০০০০ এর মধ্যে সংখ্যা দিন"),
      )
      .transform(Number),
    licenseNumber: text(30),
    baseDistrict: z.string().min(1, t("Select a district", "জেলা বাছাই করুন")),
    serviceDistricts: z.array(z.string()).min(1, t("Select at least one district", "অন্তত একটি জেলা বাছাই করুন")),
  });
}

export type TransporterFormValues = z.input<ReturnType<typeof transporterSchema>>;
