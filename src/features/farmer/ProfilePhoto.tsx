"use client";

import Image from "next/image";
import { useState } from "react";
import { LuImage } from "react-icons/lu";
import type { FarmerProfile } from "@/features/farmer/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";


const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024;

interface ProfilePhotoProps {
  url: string | null;
  onSaved: (profile: FarmerProfile) => void;
}

export function ProfilePhoto({ url, onSaved }: Readonly<ProfilePhotoProps>) {
  const { t } = useLanguage();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    input.value = ""; 
    if (!file) return;

    if (!TYPES.includes(file.type)) {
      setError(t("Choose a JPEG, PNG or WebP image", "JPEG, PNG বা WebP ছবি দিন"));
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(t("The image must be 2 MB or smaller", "ছবি ২ MB এর মধ্যে হতে হবে"));
      return;
    }

    const form = new FormData();
    form.append("image", file);
    setError("");
    setUploading(true);
    try {
      const result = await api.post<FarmerProfile>("/farmers/me/profile-image", form);
      onSaved(result.data);
    } catch (reason) {
      setError((reason as ApiError).message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex items-center gap-4">
      <span className="flex h-[88px] w-[88px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-primary-soft to-[#8fd8a6] text-primary">
        {url ? (
          <Image src={url} alt={t("Farm photo", "খামারের ছবি")} width={88} height={88} className="h-full w-full object-cover" />
        ) : (
          <LuImage className="h-7 w-7" aria-hidden />
        )}
      </span>
      <div className="flex flex-col items-start gap-2">
        <label className="flex min-h-9 cursor-pointer items-center rounded-full border border-primary bg-white px-3 text-sm font-semibold text-primary focus-within:ring-2 focus-within:ring-primary">
          {uploading ? t("Uploading...", "আপলোড হচ্ছে...") : t("Upload photo", "ছবি আপলোড")}
          <input type="file" accept={TYPES.join(",")} onChange={upload} disabled={uploading} className="sr-only" />
        </label>
        <span className="text-xs text-muted">{t("JPEG, PNG or WebP, max 2 MB", "JPEG, PNG বা WebP, সর্বোচ্চ ২ MB")}</span>
        {error && <span role="alert" className="text-sm text-danger">{error}</span>}
      </div>
    </div>
  );
}