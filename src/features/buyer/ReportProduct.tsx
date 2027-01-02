"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { Button } from "@/components/Button";
import { Select, Textarea } from "@/components/FormFields";
import { Modal } from "@/components/Modal";
import { showToast } from "@/components/Toast";
import { errorText } from "@/features/buyer/accountSchema";
import { REPORT_REASONS } from "@/features/buyer/reportLabels";
import type { ReportReason } from "@/features/buyer/types";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";

/** "Report this product" on the product page. Only buyers can report. */
export function ReportProduct({ productId }: Readonly<{ productId: string }>) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>("MISLEADING_PRICE");
  const [details, setDetails] = useState("");
  const [detailsError, setDetailsError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user && user.role !== "BUYER") return null;

  function start() {
    if (!user) return router.push("/login");
    setError("");
    setDetailsError("");
    setOpen(true);
  }

  async function submit() {
    // The same rule as the backend: "Other" needs details, and details need 10 characters.
    const result = z
      .string()
      .trim()
      .max(1000, t("At most 1000 characters", "সর্বোচ্চ ১০০০ অক্ষর"))
      .refine(
        (text) => text.length >= 10 || (text === "" && reason !== "OTHER"),
        t("Write at least 10 characters.", "কমপক্ষে ১০ অক্ষর লিখুন।"),
      )
      .safeParse(details);
    if (!result.success) return setDetailsError(result.error.issues[0].message);

    setDetailsError("");
    setError("");
    setBusy(true);
    try {
      await api.post(`/products/${productId}/reports`, { reason, description: result.data || undefined });
      setOpen(false);
      setDetails("");
      showToast({
        title: t("Report sent", "রিপোর্ট পাঠানো হয়েছে"),
        message: t("See it in Account → My product reports.", "অ্যাকাউন্ট → আমার পণ্য রিপোর্ট-এ দেখুন।"),
      });
    } catch (failure) {
      const known = failure instanceof ApiError ? failure : null;
      if (known?.code === "REPORT_EXISTS") {
        setError(t("You already have an open report for this product.", "এই পণ্যে আপনার একটি রিপোর্ট আগে থেকেই আছে।"));
      } else if (known?.status === 429) {
        setError(t("You can send 5 reports in one hour. Try again later.", "ঘণ্টায় ৫টি রিপোর্ট পাঠানো যায়। পরে আবার চেষ্টা করুন।"));
      } else {
        setError(errorText(failure, t));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={start}
        className="relative text-sm font-semibold text-danger after:absolute after:-inset-x-2 after:-inset-y-3"
      >
        {t("Report this product", "এই পণ্যটি রিপোর্ট করুন")}
      </button>
      <Modal
        open={open}
        title={t("Report this product", "এই পণ্যটি রিপোর্ট করুন")}
        busy={busy}
        onClose={() => setOpen(false)}
      >
        <Select
          label={t("Reason", "কারণ")}
          value={reason}
          onChange={(event) => {
            setReason(event.target.value as ReportReason);
            setDetailsError("");
          }}
        >
          {Object.entries(REPORT_REASONS).map(([value, label]) => (
            <option key={value} value={value}>
              {t(label.en, label.bn)}
            </option>
          ))}
        </Select>
        <Textarea
          label={reason === "OTHER" ? t("Details", "বিস্তারিত") : t("Details (optional)", "বিস্তারিত (ঐচ্ছিক)")}
          placeholder={t("Tell us what is wrong", "কী সমস্যা তা লিখুন")}
          maxLength={1000}
          value={details}
          error={detailsError}
          onChange={(event) => {
            setDetails(event.target.value);
            setDetailsError("");
          }}
        />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" disabled={busy} onClick={() => setOpen(false)}>
            {t("Cancel", "বাতিল")}
          </Button>
          <Button className="flex-1" loading={busy} onClick={submit}>
            {t("Submit report", "রিপোর্ট জমা দিন")}
          </Button>
        </div>
      </Modal>
    </>
  );
}
