"use client";

import { ErrorState } from "@/components/ErrorState";
import { ImageUploader } from "@/components/ImageUploader";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useState } from "react";
import { LuStar } from "react-icons/lu";
import { ConfirmDialog } from "@/features/farmer/ConfirmDialog";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

interface ProductImage {
  id: string;
  url: string;
  thumbnailUrl: string;
  isPrimary: boolean;
}

const MAX_PHOTOS = 5;

export default function ProductPhotosPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const path = `/products/${id}/images`;
  const { data: images, error: loadError, reload } = useApi<ProductImage[]>(path);

  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState<ProductImage | null>(null);

  // Runs one change and then loads the list again
  async function change(action: () => Promise<unknown>) {
    setError("");
    setBusy(true);
    try {
      await action();
      reload();
    } catch (reason) {
      setError((reason as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  async function upload(file: File) {
    const form = new FormData();
    form.append("image", file);
    setUploading(true);
    await change(() => api.post(path, form));
    setUploading(false);
  }

  async function remove() {
    if (!removing) return;
    await change(() => api.delete(`${path}/${removing.id}`));
    setRemoving(null);
  }

  if (loadError) return <ErrorState message={loadError} onRetry={reload} />;

  if (!images) {
    return (
      <SkeletonGroup label={t("Loading...", "লোড হচ্ছে...")} className="mx-auto grid w-full max-w-4xl grid-cols-2 gap-2 md:grid-cols-3">
        {[1, 2].map((tile) => (
          <Skeleton key={tile} className="aspect-square" />
        ))}
      </SkeletonGroup>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3">
      <p className="text-sm text-muted">
        {t("JPEG, PNG or WebP, max 2 MB, up to 5 photos", "JPEG, PNG বা WebP, সর্বোচ্চ ২ MB, মোট ৫টি ছবি")}
      </p>

      {error && (
        <p role="alert" className="rounded-control bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {images.map((image, index) => (
            <li
              key={image.id}
              className={`overflow-hidden rounded-card border bg-white ${image.isPrimary ? "border-primary" : "border-border"}`}
            >
              <div className="relative aspect-square">
                <Image
                  src={image.thumbnailUrl || image.url}
                  alt={t(`Product photo ${index + 1}`, `পণ্যের ছবি ${index + 1}`)}
                  fill
                  sizes="(min-width: 768px) 300px, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-1 px-2 text-sm font-semibold">
                {image.isPrimary ? (
                  <span className="flex min-h-11 items-center gap-1 text-primary">
                    <LuStar className="h-4 w-4 fill-current" aria-hidden />
                    {t("Primary", "প্রধান")}
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => change(() => api.patch(`${path}/${image.id}/primary`))}
                    className="min-h-11 text-primary disabled:opacity-60"
                  >
                    {t("Set primary", "প্রধান করুন")}
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setRemoving(image)}
                  className="min-h-11 text-danger disabled:opacity-60"
                >
                  {t("Delete", "মুছুন")}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {images.length < MAX_PHOTOS ? (
        <ImageUploader variant="tile" uploading={uploading} disabled={busy} onSelect={upload} onInvalid={setError} />
      ) : (
        <p className="text-sm text-muted">
          {t("You have 5 photos. Delete one to add another.", "৫টি ছবি আছে। নতুন ছবি দিতে একটি মুছুন।")}
        </p>
      )}

      <ConfirmDialog
        open={removing !== null}
        title={t("Delete this photo?", "ছবিটি মুছবেন?")}
        message={t("The photo will be removed from the product.", "ছবিটি পণ্য থেকে মুছে যাবে।")}
        confirmLabel={t("Delete", "মুছুন")}
        danger
        busy={busy}
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      />
    </div>
  );
}