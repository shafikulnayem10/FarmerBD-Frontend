"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/FormFields";
import { Chips } from "@/features/farmer/AnalyticsParts";
import { InventoryList, SalesList, StockList } from "@/features/farmer/ReportList";
import { PERIODS, rangeSchema } from "@/features/farmer/reports";
import type { MySubscription } from "@/features/farmer/subscription";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

function DateRange({ onApply }: Readonly<{ onApply: (query: string) => void }>) {
  const { t } = useLanguage();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(rangeSchema(t)), defaultValues: { from: "", to: "" } });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(({ from, to }) => onApply(`from=${from}&to=${to}`))}
      className="flex flex-col gap-3"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label={t("From", "শুরু")} type="date" error={errors.from?.message} {...register("from")} />
        <Input label={t("To", "শেষ")} type="date" error={errors.to?.message} {...register("to")} />
      </div>
      <div className="flex justify-center">
        <Button type="submit" className="min-w-45">
          {t("Show report", "রিপোর্ট দেখুন")}
        </Button>
      </div>
    </form>
  );
}

export default function FarmerReportsPage() {
  const { t } = useLanguage();
  const me = useApi<MySubscription>("/subscriptions/me");
  const [tab, setTab] = useState(0);
  const [period, setPeriod] = useState("30d");
  const [custom, setCustom] = useState("");

  const query = period === "custom" ? custom : (PERIODS.find((item) => item.key === period)?.query ?? "");
  const waiting = period === "custom" && !custom;
  const premium = me.data ? me.data.tier === "PREMIUM" : undefined;

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-3">
      <Chips
        label={t("Report", "রিপোর্ট")}
        value={tab}
        onChange={setTab}
        options={[
          { value: 0, label: t("Sales", "বিক্রি") },
          { value: 1, label: t("Inventory", "মজুদ") },
          { value: 2, label: t("Stock log", "স্টক লগ") },
        ]}
      />

      {tab !== 1 && (
        <>
          <Select
            label={t("Period", "সময়কাল")}
            value={period}
            onChange={(event) => {
              setPeriod(event.target.value);
              setCustom("");
            }}
          >
            {PERIODS.map((item) => (
              <option key={item.key} value={item.key}>
                {t(item.en, item.bn)}
              </option>
            ))}
          </Select>
          {period === "custom" && <DateRange onApply={setCustom} />}
        </>
      )}

      {tab === 0 && !waiting && <SalesList key={query} query={query} premium={premium} />}
      {tab === 1 && <InventoryList premium={premium} />}
      {tab === 2 && !waiting && <StockList key={query} query={query} premium={premium} />}
    </div>
  );
}
