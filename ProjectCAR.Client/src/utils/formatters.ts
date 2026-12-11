export function formatCurrency(
  amount: number,
  currency = "HUF"
): string {
  return new Intl.NumberFormat("hu-HU", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "HUF" ? 0 : 2,
  }).format(amount);
}

export function formatDate(date: string | null): string {
  if (!date) return "Nincs megadva";

  return new Date(date).toLocaleDateString("hu-HU");
}

export function formatPercentage(value: number): string {
  return `${Number(value.toFixed(1))}%`;
}