"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonClass } from "@/components/Button";
import { Input } from "@/components/FormFields";
import { CodeBadge } from "@/features/admin/CodeBadge";
import { DataTable } from "@/features/admin/DataTable";
import { useFormat } from "@/features/admin/format";
import { ModerateProductDialog } from "@/features/admin/ModerateProductDialog";
import type { AdminProduct } from "@/features/admin/moderationTypes";
import { StatusSelect } from "@/features/admin/StatusSelect";
import { useAdminList } from "@/features/admin/useAdminList";
import { UNIT_LABELS } from "@/features/buyer/format";
import { useLanguage } from "@/lib/language";
import { useDebounce } from "@/lib/useDebounce";

const PRODUCT_STATUSES = ["ACTIVE", "OUT_OF_STOCK", "DRAFT", "ARCHIVED", "BLOCKED"];

export default function AdminProductsPage() {
  const { t } = useLanguage();
  const { money } = useFormat();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [moderating, setModerating] = useState<AdminProduct | null>(null);
  // "Blocked" is set by an admin and the other statuses by the farmer, so the backend has two filters.
  const list = useAdminList<AdminProduct>("/admin/products", {
    search: useDebounce(search).trim(),
    [status === "BLOCKED" ? "moderationStatus" : "status"]: status,
  });

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 md:gap-3">
        <Input
          type="search"
          label={t("Search", "খুঁজুন")}
          placeholder={t("Product name", "পণ্যের নাম")}
          maxLength={100}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <StatusSelect
          label={t("Status", "অবস্থা")}
          all={t("All statuses", "সব অবস্থা")}
          codes={PRODUCT_STATUSES}
          value={status}
          onChange={setStatus}
        />
      </div>
      <DataTable
        list={list}
        emptyTitle={t("No products found", "কোনো পণ্য পাওয়া যায়নি")}
        emptyMessage={t("Try another search or filter.", "অন্য কিছু খুঁজুন বা ফিল্টার বদলান।")}
        columns={[
          { label: t("Product", "পণ্য"), width: "w-[23%]", keepWords: true, cell: (product) => product.name },
          { label: t("Farm", "খামার"), width: "w-[22%]", keepWords: true, cell: (product) => product.farmer?.farmName || "—" },
          {
            label: t("Price", "দাম"),
            width: "w-[15%]",
            keepWords: true,
            cell: (product) => (
              <>
                <span className="whitespace-nowrap">{money(product.pricePerUnit)}</span>{" "}
                <span className="whitespace-nowrap">/ {t(UNIT_LABELS[product.unit].en, UNIT_LABELS[product.unit].bn)}</span>
              </>
            ),
          },
          {
            label: t("Status", "অবস্থা"),
            width: "w-[15%]",
            cell: (product) => <CodeBadge status={product.moderationStatus === "BLOCKED" ? "BLOCKED" : product.status} />,
          },
          {
            label: t("Action", "করণীয়"),
            width: "w-[25%]",
            cell: (product) => (
              <div className="flex flex-wrap gap-1.5">
                <Button size="small" variant="secondary" onClick={() => setModerating(product)}>{t("Moderate", "পর্যালোচনা")}</Button>
                <Link
                  href={`/admin/products/${product.id}/stock-logs`}
                  className={buttonClass({ variant: "ghost", size: "small", className: "whitespace-nowrap" })}
                >
                  {t("Stock logs", "স্টক লগ")}
                </Link>
              </div>
            ),
          },
        ]}
      />
      {moderating && (
        <ModerateProductDialog product={moderating} onDone={list.reload} onClose={() => setModerating(null)} />
      )}
    </>
  );
}
