import { z } from "zod";

type Translate = (en: string, bn: string) => string;

export const REGISTER_ROLES = ["BUYER", "FARMER", "TRANSPORTER"] as const;

const PHONE = /^01[3-9]\d{8}$/;

export function normalizePhone(value: string) {
  return value.trim().replace(/[\s-]/g, "").replace(/^\+?88(?=01)/, "");
}

const email = (t: Translate) =>
  z
    .string()
    .trim()
    .pipe(z.email(t("Enter a valid email address", "সঠিক ইমেইল দিন")))
    .pipe(z.string().max(150, t("Email is too long", "ইমেইল বেশি লম্বা")));

function newPasswordRule(t: Translate) {
  const rule = t("At least 8 characters with a letter and a digit", "কমপক্ষে ৮ অক্ষর, একটি ইংরেজি অক্ষর ও একটি সংখ্যা");
  return z
    .string()
    .min(8, rule)
    .regex(/[A-Za-z]/, rule)
    .regex(/\d/, rule)
    .refine((value) => new TextEncoder().encode(value).length <= 72, t("Password is too long", "পাসওয়ার্ড বেশি লম্বা"));
}

export function changePasswordSchema(t: Translate) {
  return z
    .object({
      currentPassword: z
        .string()
        .min(1, t("Enter your current password", "বর্তমান পাসওয়ার্ড দিন"))
        .max(200, t("Password is too long", "পাসওয়ার্ড বেশি লম্বা")),
      newPassword: newPasswordRule(t),
      confirmPassword: z.string().min(1, t("Repeat the new password", "নতুন পাসওয়ার্ড আবার দিন")),
    })
    .refine((values) => values.newPassword !== values.currentPassword, {
      path: ["newPassword"],
      message: t("Use a password different from the current one", "বর্তমানটির থেকে আলাদা পাসওয়ার্ড দিন"),
    })
    .refine((values) => values.confirmPassword === values.newPassword, {
      path: ["confirmPassword"],
      message: t("Passwords do not match", "দুই পাসওয়ার্ড মিলছে না"),
    });
}

export function loginSchema(t: Translate) {
  return z.object({
    email: email(t),
    password: z.string().min(1, t("Enter your password", "পাসওয়ার্ড দিন")),
  });
}

export function registerSchema(t: Translate) {
  return z.object({
    role: z.enum(REGISTER_ROLES),
    fullName: z
      .string()
      .trim()
      .min(1, t("Enter your full name", "আপনার পুরো নাম দিন"))
      .max(100, t("Name is too long", "নাম বেশি লম্বা")),
    email: email(t),
    phone: z
      .string()
      .transform(normalizePhone)
      .pipe(z.string().regex(PHONE, t("Phone must look like 01XXXXXXXXX", "ফোন নম্বর 01XXXXXXXXX এর মতো হতে হবে"))),
    password: newPasswordRule(t),
  });
}
