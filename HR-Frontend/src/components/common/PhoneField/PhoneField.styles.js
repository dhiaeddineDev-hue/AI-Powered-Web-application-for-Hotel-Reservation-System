export const phoneFieldStyles = {
  wrapper: {
    width: "100%",
  },
  field: {
    "& .MuiFormHelperText-root": {
      marginLeft: 0.5,
      marginTop: 0.5,
      minHeight: "2.4em",
      lineHeight: 1.2,
      fontSize: "0.78rem",
      whiteSpace: "normal",
    },
    "& .MuiOutlinedInput-root": {
      transition: "box-shadow 0.2s ease",
      "&.Mui-focused": {
        boxShadow: "0 0 0 3px rgba(201, 162, 75, 0.15)",
      },
    },
    "& .MuiInputLabel-root:not(.MuiInputLabel-shrink)": {
      transform: "translate(100px, 16px) scale(1)",
    },
  },
  adornment: {
    mr: 1,
    height: "auto",
  },
  dialSelect: {
    "& .MuiSelect-select": {
      display: "flex",
      alignItems: "center",
      paddingTop: 0,
      paddingBottom: 0,
      paddingRight: "20px !important",
    },
    "&:before, &:after": {
      display: "none",
    },
  },
  selectedValue: {
    display: "flex",
    alignItems: "center",
    gap: 0.75,
  },
  dialText: {
    fontSize: "0.95rem",
    fontWeight: 500,
  },
  flagImg: {
    width: 24,
    height: 16,
    borderRadius: "2px",
    objectFit: "cover",
    boxShadow: "0 0 0 1px rgba(0,0,0,0.08)",
    flexShrink: 0,
  },
  menuPaper: {
    maxHeight: 320,
    borderRadius: 2,
    minWidth: 260,
  },
  option: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    width: "100%",
  },
  optionName: {
    flex: 1,
    fontSize: "0.9rem",
  },
  optionDial: {
    color: "text.secondary",
    fontSize: "0.85rem",
  },
};
