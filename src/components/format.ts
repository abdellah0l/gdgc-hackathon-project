// Shared display helpers. Every amount in the app is an integer number of DZD.

const dzdFormatter = new Intl.NumberFormat("fr-DZ", {
  style: "currency",
  currency: "DZD",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("en-DZ");

const percentFormatter = new Intl.NumberFormat("en-DZ", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function formatDZD(value: number): string {
  return dzdFormatter.format(value);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatPercent(value: number): string {
  return percentFormatter.format(value);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
