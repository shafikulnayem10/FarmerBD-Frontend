"use client";

import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { showToast } from "@/components/Toast";
import { ConfirmDialog } from "@/features/farmer/ConfirmDialog";
import { PRODUCT_STATUS, UNITS } from "@/features/farmer/ProductCard";
import { getPendingNotice, ProductForm, setPendingNotice, type Notice } from "@/features/farmer/ProductForm";
import type { Category, ProductValues } from "@/features/farmer/productSchema";
import type { FarmerProduct } from "@/features/farmer/types";
import { api, ApiError } from "@/lib/api";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const LINK_BUTTON =
  "flex min-h-11 items-center justify-center rounded-control border border-primary bg-white font-semibold text-primary";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const router = useRouter();
  const product = useApi<FarmerProduct>(`/farmers/me/products/${id}`);
  const categories = useApi<Category[]>("/categories");

  const [notice, setNotice] = useState<Notice | null>(getPendingNotice);
  const [dialog, setDialog] = useState<"archive" | "delete" | null>(null);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState("");

  useEffect(() => {
    const pending = getPendingNotice();
    if (pending && !pending.isError) showToast({ title: pending.text });
    setPendingNotice(null);
  }, []);

  async function save(values: ProductValues, publish: boolean) {
    setNotice(null);
    const changes = { ...values, availableQuantity: undefined };
    let result = await api.patch<FarmerProduct>(`/products/${id}`, changes);
    product.setData(result.data);
    if (publish) {
      result = await api.patch<FarmerProduct>(`/products/${id}/status`, { status: "ACTIVE" });
      product.setData(result.data);
    }
    showToast({ title: publish ? t("Product published.", "পণ্য প্রকাশ হয়েছে।") : t("Changes saved.", "পরিবর্তন সেভ হয়েছে।") });
  }

  async function confirm() {
    setBusy(true);
    setDialogError("");
    try {
      if (dialog === "delete") {
        await api.delete(`/products/${id}`);
        router.replace("/farmer/products");
        return;
      }
      const result = await api.patch<FarmerProduct>(`/products/${id}/status`, { status: "ARCHIVED" });
      product.setData(result.data);
      setDialog(null);
      showToast({ title: t("Product archived.", "পণ্য আর্কাইভ হয়েছে।") });
    } catch (reason) {
      setDialogError((reason as ApiError).message);
    }
    setBusy(false);
  }

  const closeDialog = () => {
    setDialog(null);
    setDialogError("");
  };

  const error = product.error || categories.error;
  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          product.reload();
          categories.reload();
        }}
      >
        <Link href="/farmer/products" className="flex min-h-11 items-center font-semibold text-primary">
          {t("Back to products", "পণ্যের তালিকায় ফিরুন")}
        </Link>
      </ErrorState>
    );
  }

  const item = product.data;
  if (!item || item.id !== id || !categories.data) {
    return (
      <SkeletonGroup label={t("Loading...", "লোড হচ্ছে...")} className="mx-auto flex w-full max-w-2xl flex-col gap-3">
        {[1, 2, 3, 4, 5].map((row) => (
          <Skeleton key={row} className="h-12" />
        ))}
      </SkeletonGroup>
    );
  }

  const status = PRODUCT_STATUS[item.status];

  return (
    <div className="flex flex-col gap-4">
      {item.moderationStatus === "BLOCKED" && (
        <p role="alert" className="mx-auto w-full max-w-4xl rounded-control bg-danger-soft px-4 py-3 text-sm text-danger">
          {t("Blocked by admin. Buyers cannot see it.", "অ্যাডমিন ব্লক করেছেন। ক্রেতারা এটি দেখতে পাবেন না।")}
          {item.moderationReason && ` (${item.moderationReason})`}
        </p>
      )}
      {notice?.isError && (
        <p role="alert" className="mx-auto w-full max-w-4xl rounded-control bg-danger-soft px-4 py-3 text-sm text-danger">
          {notice.text}
        </p>
      )}

      <ProductForm categories={categories.data} product={item} onSave={save}>
        <div className="grid grid-cols-2 gap-2">
          <Link href={`/farmer/products/${id}/photos`} className={LINK_BUTTON}>
            {t("Photos", "ছবি")}
          </Link>
          <Link href={`/farmer/products/${id}/stock`} className={LINK_BUTTON}>
            {t("Stock", "স্টক")}
          </Link>
        </div>
        <p className="rounded-control bg-info-soft px-4 py-3 text-sm">
          {t("Current stock", "বর্তমান স্টক")}: {item.availableQuantity} {t(UNITS[item.unit].en, UNITS[item.unit].bn)}. {t("Status", "অবস্থা")}:{" "}
          {t(status.en, status.bn)}
        </p>
        {item.status !== "ARCHIVED" && (
          <button type="button" onClick={() => setDialog("archive")} className="min-h-11 font-semibold text-primary">
            {t("Archive product", "পণ্য আর্কাইভ করুন")}
          </button>
        )}
        <button type="button" onClick={() => setDialog("delete")} className="min-h-11 font-semibold text-danger">
          {t("Delete product", "পণ্য মুছুন")}
        </button>
      </ProductForm>

      <ConfirmDialog
        open={dialog !== null}
        title={dialog === "delete" ? t("Delete this product?", "পণ্যটি মুছবেন?") : t("Archive this product?", "পণ্যটি আর্কাইভ করবেন?")}
        message={
          dialog === "delete"
            ? t(`${item.name} will be removed from the marketplace.`, `${item.name} মার্কেটপ্লেস থেকে মুছে যাবে।`)
            : t(
                `${item.name} will be hidden from buyers. You can find it under Archived.`,
                `${item.name} ক্রেতাদের থেকে লুকানো থাকবে। আর্কাইভে পাবেন।`,
              )
        }
        confirmLabel={dialog === "delete" ? t("Delete", "মুছুন") : t("Archive", "আর্কাইভ")}
        danger={dialog === "delete"}
        busy={busy}
        error={dialogError}
        onConfirm={confirm}
        onCancel={closeDialog}
      />

    </div>
  );
}