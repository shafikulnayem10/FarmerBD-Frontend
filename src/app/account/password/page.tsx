import { ChangePasswordForm } from "@/features/auth/ChangePasswordForm";
import { BuyerShell } from "@/features/buyer/BuyerShell";

export default function BuyerPasswordPage() {
  return (
    <BuyerShell title={{ en: "Change password", bn: "পাসওয়ার্ড বদলান" }} backHref="/account">
      <ChangePasswordForm />
    </BuyerShell>
  );
}
