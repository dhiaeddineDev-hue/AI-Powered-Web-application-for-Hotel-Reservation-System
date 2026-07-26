export const predictionDatePickerStyles = {
  wrap: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 2,
    flexWrap: "wrap",
    p: 2.5,
    borderRadius: 3,
    border: "1px solid",
    borderColor: "divider",
    bgcolor: "action.hover",
  },
  label: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
    "& svg": { color: "secondary.main", flexShrink: 0 },
  },
  title: {
    fontWeight: 700,
  },
  hint: {
    fontSize: "0.85rem",
    color: "text.secondary",
  },
  field: {
    minWidth: 200,
    "& .MuiOutlinedInput-root": {
      borderRadius: 2,
      bgcolor: "background.paper",
    },
  },
};
