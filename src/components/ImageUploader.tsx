"use client";

import { LuImage } from "react-icons/lu";
import { useLanguage } from "@/lib/language";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024;

const STYLES = {
  button:
    "relative flex min-h-9 cursor-pointer items-center rounded-control border border-primary bg-white px-3 text-sm font-semibold text-primary after:absolute after:inset-x-0 after:-inset-y-[5px] focus-within:ring-2 focus-within:ring-primary",
  tile: "flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-card border border-primary bg-white font-semibold text-primary focus-within:ring-2 focus-within:ring-primary",
};

interface ImageUploaderProps {
  variant?: keyof typeof STYLES;
  uploading: boolean;
  disabled?: boolean;
  onSelect: (file: File) => void;
  onInvalid: (message: string) => void;
}

export function ImageUploader({ variant = "button", uploading, disabled = false, onSelect, onInvalid }: Readonly<ImageUploaderProps>) {
  const { t } = useLanguage();

  function choose(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (!TYPES.includes(file.type) || file.size > MAX_BYTES) {
      onInvalid(t("Only JPEG, PNG or WebP images up to 2 MB are allowed.", "শুধু ২ MB পর্যন্ত JPEG, PNG বা WebP ছবি দেওয়া যাবে।"));
      return;
    }
    onSelect(file);
  }

  return (
    <label className={STYLES[variant]}>
      {variant === "tile" && <LuImage className="h-6 w-6" aria-hidden />}
      {uploading ? t("Uploading...", "আপলোড হচ্ছে...") : t("Upload photo", "ছবি আপলোড")}
      <input type="file" accept={TYPES.join(",")} onChange={choose} disabled={disabled || uploading} className="sr-only" />
    </label>
  );
}
