"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LuHeart } from "react-icons/lu";
import { showToast } from "@/components/Toast";
import { errorText } from "@/features/buyer/accountSchema";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const LOOKS = {
  bar: "-mr-1 flex h-11 w-9 shrink-0 items-center justify-center text-primary",
  photo:
    "absolute right-3 top-3 hidden h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-primary hover:bg-primary-soft! md:flex",
};

interface SaveButtonProps {
  productId: string;
  /** bar: in the phone bar. photo: on the product photo, on tablets and desktops. */
  place: keyof typeof LOOKS;
}

interface HeartProps {
  place: keyof typeof LOOKS;
  saved: boolean;
  busy?: boolean;
  onClick: () => void;
}

function Heart({ place, saved, busy = false, onClick }: Readonly<HeartProps>) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-pressed={saved}
      aria-label={t("Save this product", "পণ্যটি সেভ করুন")}
      className={LOOKS[place]}
    >
      <LuHeart className={`h-[22px] w-[22px] ${saved ? "fill-current" : ""}`} aria-hidden />
    </button>
  );
}

function BuyerHeart({ productId, place }: Readonly<SaveButtonProps>) {
  const { t } = useLanguage();
  const { data, loading, setData } = useApi<{ saved: boolean }>(`/wishlist/${productId}/status`);
  const [busy, setBusy] = useState(false);
  const saved = data?.saved ?? false;

  async function toggle() {
    setBusy(true);
    setData({ saved: !saved }); // the heart changes at once, and goes back if the server says no
    try {
      if (saved) await api.delete(`/wishlist/${productId}`);
      else await api.post(`/wishlist/${productId}`);
      showToast({ title: saved ? t("Removed from saved", "সেভ থেকে সরানো হয়েছে") : t("Saved", "সেভ করা হয়েছে") });
    } catch (reason) {
      setData({ saved });
      showToast({ kind: "error", title: errorText(reason, t) });
    } finally {
      setBusy(false);
    }
  }

  return <Heart place={place} saved={saved} busy={busy || loading} onClick={toggle} />;
}

/** The heart of a product. Guests go to the login page, other roles do not see it. */
export function SaveButton({ productId, place }: Readonly<SaveButtonProps>) {
  const { user } = useAuth();
  const router = useRouter();

  if (!user) return <Heart place={place} saved={false} onClick={() => router.push("/login")} />;
  if (user.role !== "BUYER") return null;
  return <BuyerHeart productId={productId} place={place} />;
}
