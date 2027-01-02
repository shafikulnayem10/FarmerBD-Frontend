import type { ReportAnswer } from "@/features/admin/reports";

export interface RouteEarnings {
  name: string;
  earnings: number;
  delivered: number;
}

/**
 * GET /reports/me/deliveries: one row per route, as in the admin delivery report.
 * Returns null when the rows have another shape, so the page shows a problem and not an empty chart.
 */
export function readRoutes({ rows }: Partial<ReportAnswer>): RouteEarnings[] | null {
  if (!Array.isArray(rows)) return null;
  const routes = rows.map((row) => ({
    name: `${row.from} → ${row.to}`,
    earnings: Number(row.earnings),
    delivered: Number(row.delivered),
  }));
  const readable = rows.every((row) => row.from && row.to) && routes.every((route) => Number.isFinite(route.earnings));
  return readable ? routes.filter((route) => route.earnings > 0).sort((a, b) => b.earnings - a.earnings) : null;
}
