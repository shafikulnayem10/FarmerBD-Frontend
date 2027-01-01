"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/Button";
import { Input } from "@/components/FormFields";
import { AuthAlert, AuthShell, SwitchLink } from "@/features/auth/AuthShell";
import { loginSchema } from "@/features/auth/schemas";
import { ApiError } from "@/lib/api";
import { ROLE_HOME, useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import { takeReturnPath } from "@/lib/returnPath";

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [failure, setFailure] = useState<ApiError | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema(t)), defaultValues: { email: "", password: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setFailure(null);
    try {
      const user = await login(values.email, values.password);
      router.push(takeReturnPath(user.id) ?? ROLE_HOME[user.role]);
    } catch (caught) {
      setFailure(caught instanceof ApiError ? caught : new ApiError("Login failed. Please try again.", 0));
    }
  });

  const suspended = failure?.status === 403 && /suspended/i.test(failure.message);
  let message = failure?.message;
  if (failure?.status === 401) message = t("Invalid email or password.", "ইমেইল বা পাসওয়ার্ড ঠিক নেই।");
  if (failure?.status === 429) message = t("Too many attempts. Please wait a minute and try again.", "অনেকবার চেষ্টা হয়েছে। এক মিনিট পরে আবার চেষ্টা করুন।");
  if (suspended) message = t("Your account is suspended. You can’t log in right now.", "আপনার অ্যাকাউন্ট স্থগিত আছে। এখন লগইন করা যাবে না।");

  return (
    <AuthShell
      title={t("Log in", "লগ ইন")}
      heading={[t("WEL", "স্বাগ"), t("COME", "তম")]}
      subtitle={t("Log in to buy, sell or deliver fresh produce", "তাজা পণ্য কিনতে, বেচতে বা পৌঁছে দিতে লগইন করুন")}
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5">
        {failure && <AuthAlert tone={suspended ? "warning" : "danger"}>{message}</AuthAlert>}
        <Input
          label={t("Email", "ইমেইল")}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label={t("Password", "পাসওয়ার্ড")}
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" loading={isSubmitting}>
          {isSubmitting ? t("Please wait...", "অপেক্ষা করুন...") : t("Log in", "লগ ইন")}
        </Button>
      </form>
      <SwitchLink text={t("New to FarmerBD?", "FarmerBD-তে নতুন?")} href="/register" label={t("Create an account", "অ্যাকাউন্ট খুলুন")} />
    </AuthShell>
  );
}
