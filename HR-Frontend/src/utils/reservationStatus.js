export const RESERVATION_STATUSES = [
  "pending",
  "confirmed",
  "checked_in",
  "checked_out",
  "cancelled",
  "no_show",
];

const META = {
  pending: { label: "Pending", color: "#E0883B", chip: "warning" },
  confirmed: { label: "Confirmed", color: "#1565C0", chip: "info" },
  checked_in: { label: "Checked in", color: "#1A8754", chip: "success" },
  checked_out: { label: "Checked out", color: "#6B7280", chip: "default" },
  cancelled: { label: "Cancelled", color: "#D9534F", chip: "error" },
  no_show: { label: "No show", color: "#8B5E3C", chip: "default" },
};

export const getStatusMeta = (status) =>
  META[status] || { label: status, color: "#6B7280", chip: "default" };

export const getPaymentMeta = (status) => {
  const map = {
    paid: { label: "Paid", color: "#1A8754", chip: "success" },
    unpaid: { label: "Unpaid", color: "#E0883B", chip: "warning" },
    refunded: { label: "Refunded", color: "#6B7280", chip: "default" },
  };
  return (
    map[status] || {
      label: status || "Unknown",
      color: "#6B7280",
      chip: "default",
    }
  );
};
