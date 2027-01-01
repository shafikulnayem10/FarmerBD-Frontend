"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/Button";
import { Input } from "@/components/FormFields";
import { AuthAlert, AuthShell, SwitchLink } from "@/features/auth/AuthShell";
import { REGISTER_ROLES, registerSchema } from "@/features/auth/schemas";
import { ApiError } from "@/lib/api";
import { ROLE_HOME, useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

const FIELDS = ["role", "fullName", "email", "phone", "password"] as const;

export default function RegisterPage() {
  const { register: createAccount } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [failure, setFailure] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema(t)),
    defaultValues: { role: "BUYER" as const, fullName: "", email: "", phone: "", password: "" },
  });

  function showFailure(error: ApiError) {
    if (error.status === 409 && /email/i.test(error.message)) {
      setError("email", { message: t("Email is already registered", "এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট আছে") }, { shouldFocus: true });
      return;
    }
    if (error.status === 409 && /phone/i.test(error.message)) {
      setError("phone", { message: t("Phone number is already registered", "এই ফোন নম্বর দিয়ে আগেই অ্যাকাউন্ট আছে") }, { shouldFocus: true });
      return;
    }
    let shown = 0;
    for (const detail of error.details) {
      const field = FIELDS.find((name) => name === detail.field);
      if (!field) continue;
      setError(field, { message: detail.errors[0] });
      shown += 1;
    }
    if (shown > 0) return;
    if (error.status === 429) {
      setFailure(t("Too many attempts. Please wait a minute and try again.", "অনেকবার চেষ্টা হয়েছে। এক মিনিট পরে আবার চেষ্টা করুন।"));
      return;
    }
    setFailure(error.message);
  }

  const onSubmit = handleSubmit(async (values) => {
    setFailure("");
    try {
      const user = await createAccount(values);
      router.push(ROLE_HOME[user.role]);
    } catch (caught) {
      showFailure(caught instanceof ApiError ? caught : new ApiError("Registration failed. Please try again.", 0));
    }
  });

  const roleNames = {
    BUYER: t("Buyer", "ক্রেতা"),
    FARMER: t("Farmer", "কৃষক"),
    TRANSPORTER: t("Transporter", "পরিবহনকারী"),
  };

  return (
    <AuthShell
      title={t("Register", "রেজিস্টার")}
      heading={[t("CRE", "অ্যাকাউন্ট "), t("ATE", "খুলুন")]}
      subtitle={t("Join FarmerBD as a buyer, farmer or driver", "ক্রেতা, কৃষক বা চালক হিসেবে FarmerBD-তে যোগ দিন")}
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5">
        {failure && <AuthAlert>{failure}</AuthAlert>}
        <fieldset>
          <legend className="mb-3 text-sm font-medium">{t("I am a", "আমি একজন")}</legend>
          <div className="flex flex-wrap gap-2">
            {REGISTER_ROLES.map((role) => (
              <label
                key={role}
                className="relative cursor-pointer rounded-full border border-border px-3 py-1.5 text-sm font-medium after:absolute after:inset-x-0 after:-inset-y-1.5 has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
              >
                <input type="radio" value={role} className="sr-only" {...register("role")} />
                {roleNames[role]}
              </label>
            ))}
          </div>
        </fieldset>
        <Input
          label={t("Full name", "পুরো নাম")}
          autoComplete="name"
          placeholder="Nusrat Jahan"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
        <Input
          label={t("Email", "ইমেইল")}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label={t("Phone (01XXXXXXXXX)", "ফোন (01XXXXXXXXX)")}
          type="tel"
          autoComplete="tel"
          placeholder="01700000000"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Input
          label={t("Password", "পাসওয়ার্ড")}
          type="password"
          autoComplete="new-password"
          placeholder={t("At least 8, with a letter and a digit", "কমপক্ষে ৮, অক্ষর ও সংখ্যা সহ")}
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" loading={isSubmitting}>
          {isSubmitting ? t("Please wait...", "অপেক্ষা করুন...") : t("Create account", "অ্যাকাউন্ট খুলুন")}
        </Button>
      </form>
      <SwitchLink text={t("Already have an account?", "আগেই অ্যাকাউন্ট আছে?")} href="/login" label={t("Sign in", "লগ ইন করুন")} />
    </AuthShell>
  );
}
