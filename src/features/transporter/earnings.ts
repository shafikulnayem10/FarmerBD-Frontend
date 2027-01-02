import { formatMoney } from "@/lib/money";

/** GET /transporters/me/earnings?from= The names are from earnings() in the backend. */
export interface EarningsAnswer {
  earnings: number;
  /** Delivered jobs only. */
  deliveries: number;
}

/** "৳ 12,480", with paisa only when there is any. A dash when the amount is not known. */
export const formatEarnings = (amount?: number) =>
  amount === undefined ? "—" : formatMoney(amount, { whole: Number.isInteger(amount) });
