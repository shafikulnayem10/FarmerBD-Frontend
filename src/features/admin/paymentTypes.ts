/** One payment of GET /admin/payments and /admin/payments/:id. */
export interface PaymentRecord {
  id: string;
  tranId: string;
  purpose: string;
  amount: number;
  status: string;
  /** The payment's id at the gateway. Empty until the gateway confirms it. */
  valId: string | null;
  onHold: boolean;
  validatedAmount: number | null;
  failureReason: string | null;
  requiresRefund: boolean;
  refundStatus: "PENDING" | "REFUNDED" | null;
  refundRefId: string | null;
}

/** The code for the badge: what an admin has to do comes before the gateway's own status. */
export function paymentCode(payment: PaymentRecord) {
  if (payment.onHold) return "ON_HOLD";
  if (payment.requiresRefund) return payment.refundStatus === "REFUNDED" ? "REFUNDED" : "REFUND";
  return payment.status;
}

/** "cs_test_a1b2c3d4…" is too long to show: "cs_test_…3d4" */
export const shortSession = (valId: string) => (valId.length > 14 ? `${valId.slice(0, 8)}…${valId.slice(-3)}` : valId);
