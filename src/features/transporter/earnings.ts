import { formatMoney } from "@/lib/money";

/**
 * GET /transporters/me/earnings?from=
 * The API document does not list these fields. The names come from the delivery report,
 * so check them against a real answer and delete the ones that are not used.
 */
export interface EarningsAnswer {
  earnings?: number | string;
  totalEarnings?: number | string;
  delivered?: number | string;
  completedDeliveries?: number | string;
  deliveries?: number | string;
}

/** null when the answer has no usable number, so the page shows a dash and never a wrong amount. */
const number = (value: unknown) =>
  (typeof value === "number" || typeof value === "string") && value !== "" && Number.isFinite(Number(value)) ? Number(value) : null;

export function readEarnings(answer: EarningsAnswer & { summary?: EarningsAnswer }) {
  const row = { ...answer, ...answer.summary };
  return {
    earnings: number(row.earnings ?? row.totalEarnings),
    completed: number(row.delivered ?? row.completedDeliveries ?? row.deliveries),
  };
}

/** "৳ 12,480", with paisa only when there is any. A dash when the amount is not known. */
export const formatEarnings = (amount?: number | null) =>
  amount === null || amount === undefined ? "—" : formatMoney(amount, { whole: Number.isInteger(amount) });
