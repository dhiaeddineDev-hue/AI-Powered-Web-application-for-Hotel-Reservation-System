export const formFieldStyles = {
  field: {
    "& .MuiFormHelperText-root": {
      marginLeft: 0.5,
      marginRight: 0,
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
    "& .Mui-focused .MuiInputAdornment-root": {
      color: "secondary.main",
    },
    "& .Mui-error .MuiInputAdornment-root": {
      color: "error.main",
    },
    "& .MuiInputLabel-root:not(.MuiInputLabel-shrink)": {
      transform: "translate(40px, 16px) scale(1)",
    },
  },
  iconBox: {
    display: "flex",
    alignItems: "center",
    color: "text.secondary",
    fontSize: "1.25rem",
  },
};
