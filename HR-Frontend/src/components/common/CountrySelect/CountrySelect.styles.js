export const countrySelectStyles = {
  field: {
    "& .MuiFormHelperText-root": {
      marginLeft: 0.5,
      marginTop: 0.5,
      minHeight: "2.4em",
      lineHeight: 1.2,
      fontSize: "0.78rem",
    },
    "& .MuiOutlinedInput-root": {
      transition: "box-shadow 0.2s ease",
      "&.Mui-focused": {
        boxShadow: "0 0 0 3px rgba(201, 162, 75, 0.15)",
      },
    },
    "& .MuiInputLabel-root:not(.MuiInputLabel-shrink)": {
      transform: "translate(40px, 16px) scale(1)",
    },
  },
  selectedValue: {
    display: "flex",
    alignItems: "center",
    gap: 1,
  },
  iconBox: {
    display: "flex",
    alignItems: "center",
    color: "text.secondary",
    fontSize: "1.25rem",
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
    maxHeight: 340,
    borderRadius: 2,
  },
  option: {
    display: "flex",
    alignItems: "center",
    gap: 1.25,
    width: "100%",
  },
  optionName: {
    fontSize: "0.92rem",
  },
};
