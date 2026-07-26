export const facilitiesEditorStyles = {
  wrap: {
    display: "flex",
    flexDirection: "column",
    gap: 1.5,
  },
  label: {
    fontWeight: 700,
    fontSize: "0.95rem",
  },
  chips: {
    display: "flex",
    flexWrap: "wrap",
    gap: 0.75,
  },
  chip: {
    fontWeight: 500,
    border: "1px solid",
    borderColor: "secondary.main",
    bgcolor: "rgba(201,162,75,0.12)",
    color: "secondary.main",
    "& .MuiChip-icon": { color: "secondary.main" },
    "& .MuiChip-deleteIcon": {
      color: "secondary.main",
      "&:hover": { color: "error.main" },
    },
  },
  emptyText: {
    fontSize: "0.85rem",
    color: "text.secondary",
    fontStyle: "italic",
  },
  select: {
    "& .MuiSelect-select": {
      color: "text.secondary",
      py: 1.2,
    },
    borderRadius: 2,
  },
  addRow: {
    display: "flex",
    gap: 1,
    alignItems: "center",
  },
  addInput: {
    flex: 1,
    "& .MuiOutlinedInput-root": { borderRadius: 2 },
  },
};
