export function formatMoney(amount: number, { whole = false } = {}) {
  return `৳ ${amount.toLocaleString("en-IN", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}
