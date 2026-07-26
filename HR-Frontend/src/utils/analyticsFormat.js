export const CHART_PALETTE = [
  "#0B1F3A",
  "#C9A24B",
  "#2E6F95",
  "#E0C074",
  "#6B8F71",
  "#A24B6B",
  "#4B6BA2",
  "#95702E",
];

export const STATUS_COLORS = {
  pending: "#9CA3AF",
  confirmed: "#2E6F95",
  checked_in: "#1A8754",
  checked_out: "#0B1F3A",
  cancelled: "#D9534F",
  no_show: "#C9924B",
};

export const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  checked_in: "Checked in",
  checked_out: "Checked out",
  cancelled: "Cancelled",
  no_show: "No show",
};

export const formatCurrency = (value) => {
  const num = Number(value) || 0;
  if (Math.abs(num) >= 1000) {
    return `$${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}k`;
  }
  return `$${num.toLocaleString()}`;
};

export const formatCurrencyFull = (value) =>
  `$${(Number(value) || 0).toLocaleString(undefined, {
    maximumFractionDigits: 0,
  })}`;

export const formatPercent = (value) => `${Number(value || 0).toFixed(1)}%`;

export const formatNumber = (value) => (Number(value) || 0).toLocaleString();

export const formatShortDate = (period) => {
  if (!period) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(period)) {
    const d = new Date(period);
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }
  if (/^\d{4}-\d{2}$/.test(period)) {
    const d = new Date(`${period}-01`);
    return d.toLocaleDateString(undefined, { month: "short", year: "2-digit" });
  }
  return period;
};
