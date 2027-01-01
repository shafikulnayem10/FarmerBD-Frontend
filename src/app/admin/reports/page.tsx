"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonClass } from "@/components/Button";
import { Select } from "@/components/FormFields";
import { downloadCsv, PERIODS, reportPath, REPORTS, type ReportAnswer } from "@/features/admin/reports";
import { ReportTable } from "@/features/admin/ReportTable";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export default function AdminReportsPage() {
  const { t } = useLanguage();
  const [report, setReport] = useState("sales");
  const [period, setPeriod] = useState("days30");

  return (
    <>
      <ReportView
        key={report}
        report={report}
        path={reportPath(report, period)}
        filters={
          <>
            <Select label={t("Report", "রিপোর্ট")} value={report} onChange={(event) => setReport(event.target.value)}>
              {Object.entries(REPORTS).map(([key, name]) => <option key={key} value={key}>{t(name.en, name.bn)}</option>)}
            </Select>
            <Select
              label={t("Period", "সময়কাল")}
              value={REPORTS[report].snapshot ? "" : period}
              disabled={REPORTS[report].snapshot}
              onChange={(event) => setPeriod(event.target.value)}
            >
              {REPORTS[report].snapshot && <option value="">{t("Right now", "এই মুহূর্তে")}</option>}
              {Object.entries(PERIODS).map(([key, name]) => <option key={key} value={key}>{t(name.en, name.bn)}</option>)}
            </Select>
          </>
        }
      />
      <Link href="/admin/reports/platform-revenue" className={buttonClass({ variant: "ghost", className: "self-center" })}>
        {t("Platform revenue report", "প্ল্যাটফর্ম আয়ের রিপোর্ট")}
      </Link>
    </>
  );
}

function ReportView({ report, path, filters }: Readonly<{ report: string; path: string; filters: React.ReactNode }>) {
  const { t } = useLanguage();
  const answer = useApi<ReportAnswer>(path);
  const { data, loading, error } = answer;

  return (
    <>
      <div className="grid items-end gap-4 md:grid-cols-[1fr_1fr_168px] md:gap-3">
        {filters}
        <Button
          variant="secondary"
          className="justify-self-center whitespace-nowrap md:w-full"
          disabled={loading || Boolean(error) || !data?.rows.length}
          onClick={() => data && downloadCsv(report, data)}
        >
          {t("Download CSV", "CSV ডাউনলোড")}
        </Button>
      </div>
      <ReportTable report={report} answer={answer} />
    </>
  );
}
