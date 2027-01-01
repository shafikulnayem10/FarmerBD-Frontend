"use client";

import Image from "next/image";
import { useState } from "react";
import { LuImage } from "react-icons/lu";
import { ImageUploader } from "@/components/ImageUploader";
import type { FarmerProfile } from "@/features/farmer/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";

interface ProfilePhotoProps {
  url: string | null;
  onSaved: (profile: FarmerProfile) => void;
}

export function ProfilePhoto({ url, onSaved }: Readonly<ProfilePhotoProps>) {
  const { t } = useLanguage();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File) {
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
      <span className="flex h-[88px] w-[88px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-soft text-primary">
        {url ? (
          <Image src={url} alt={t("Farm photo", "খামারের ছবি")} width={88} height={88} className="h-full w-full object-cover" />
        ) : (
          <LuImage className="h-7 w-7" aria-hidden />
        )}
      </span>
      <div className="flex flex-col items-start gap-2">
        <ImageUploader uploading={uploading} onSelect={upload} onInvalid={setError} />
        <span className="text-xs text-muted">{t("JPEG, PNG or WebP, max 2 MB", "JPEG, PNG বা WebP, সর্বোচ্চ ২ MB")}</span>
        {error && <span role="alert" className="text-sm text-danger">{error}</span>}
      </div>
    </div>
  );
}