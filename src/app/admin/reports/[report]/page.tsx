"use client";

import { notFound, useParams } from "next/navigation";
import { useState } from "react";
import { LuTriangleAlert } from "react-icons/lu";
import { Select } from "@/components/FormFields";
import { PillTabs } from "@/features/admin/PillTabs";
import { GROUPS, PERIODS, reportPath, REPORTS, type ReportAnswer } from "@/features/admin/reports";
import { ReportTable } from "@/features/admin/ReportTable";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const TABS = Object.entries(REPORTS).map(([key, { en, bn }]) => ({ key, href: `/admin/reports/${key}`, en, bn }));

export default function AdminReportPage() {
  const { report } = useParams<{ report: string }>();
  if (!Object.hasOwn(REPORTS, report)) notFound();
  return <Report report={report} />;
}

function Report({ report }: Readonly<{ report: string }>) {
  const { t } = useLanguage();
  const [period, setPeriod] = useState("months12");
  const [groupBy, setGroupBy] = useState("month");
  const answer = useApi<ReportAnswer>(reportPath(report, period, groupBy));
  const { snapshot, grouped } = REPORTS[report];

  return (
    <>
      <PillTabs tabs={TABS} current={report} />
      {!snapshot && (
        <div className="grid gap-4 md:grid-cols-2 md:gap-3">
          <Select label={t("Period", "সময়কাল")} value={period} onChange={(event) => setPeriod(event.target.value)}>
            {Object.entries(PERIODS).map(([key, name]) => <option key={key} value={key}>{t(name.en, name.bn)}</option>)}
          </Select>
          {grouped && (
            <Select label={t("Group by", "ভাগ করুন")} value={groupBy} onChange={(event) => setGroupBy(event.target.value)}>
              {Object.entries(GROUPS).map(([key, name]) => <option key={key} value={key}>{t(name.en, name.bn)}</option>)}
            </Select>
          )}
        </div>
      )}
      {report === "platform-revenue" && (
        <p className="flex items-start gap-2 rounded-control bg-info-soft p-3 text-sm font-medium">
          <LuTriangleAlert className="h-[18px] w-[18px] shrink-0 text-info" aria-hidden />
          {t("Revenue comes from subscriptions only.", "আয় শুধু সাবস্ক্রিপশন থেকে আসে।")}
        </p>
      )}
      <ReportTable report={report} answer={answer} />
    </>
  );
}
