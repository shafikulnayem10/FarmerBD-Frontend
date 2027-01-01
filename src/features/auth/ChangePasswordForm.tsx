"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/Button";
import { Input } from "@/components/FormFields";
import { showToast } from "@/components/Toast";
import { changePasswordSchema } from "@/features/auth/schemas";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

export function ChangePasswordForm() {
  const { t } = useLanguage();
  const { changePassword, logout } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema(t)),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await changePassword(values.currentPassword, values.newPassword);
    } catch (reason) {
      const { status, message } = reason as ApiError;
      if (status === 401) {
        showToast({ kind: "error", title: t("Session ended", "সেশন শেষ হয়ে গেছে") });
        await logout();
      } else if (/current password/i.test(message)) {
        setError("currentPassword", { message: t("Current password is incorrect", "বর্তমান পাসওয়ার্ড ঠিক নেই") });
      } else if (status === 429) {
        setError("root", {
          message: t("Too many attempts. Please wait a minute and try again.", "অনেকবার চেষ্টা হয়েছে। এক মিনিট পরে আবার চেষ্টা করুন।"),
        });
      } else {
        setError("root", { message });
      }
      return;
    }
    showToast({
      title: t("Password changed", "পাসওয়ার্ড বদলানো হয়েছে"),
      message: t("Log in with your new password.", "নতুন পাসওয়ার্ড দিয়ে লগইন করুন।"),
    });
    await logout();
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto flex min-h-[65vh] w-full max-w-md flex-col gap-4 md:min-h-0 md:rounded-card md:border md:border-border md:bg-white md:p-6"
    >
      {errors.root && (
        <p role="alert" className="rounded-control bg-danger-soft px-3 py-3 text-sm text-danger">
          {errors.root.message}
        </p>
      )}
      <Input
        label={t("Current password", "বর্তমান পাসওয়ার্ড")}
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register("currentPassword")}
      />
      <Input
        label={t("New password", "নতুন পাসওয়ার্ড")}
        type="password"
        autoComplete="new-password"
        placeholder={t("At least 8 characters", "কমপক্ষে ৮ অক্ষর")}
        error={errors.newPassword?.message}
        {...register("newPassword")}
      />
      <Input
        label={t("Confirm new password", "নতুন পাসওয়ার্ড আবার")}
        type="password"
        autoComplete="new-password"
        placeholder={t("Repeat it", "আবার লিখুন")}
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <div className="-mx-4 -mb-4 mt-auto flex justify-center border-t border-border bg-white p-3 md:m-0 md:border-0 md:p-0">
        <Button type="submit" loading={isSubmitting} className="min-w-45">
          {t("Update password", "পাসওয়ার্ড আপডেট করুন")}
        </Button>
      </div>
    </form>
  );
}
