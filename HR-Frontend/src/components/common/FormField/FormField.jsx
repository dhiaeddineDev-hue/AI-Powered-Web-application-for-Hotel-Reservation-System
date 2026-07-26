import { TextField, InputAdornment, IconButton, Box } from "@mui/material";
import { useState } from "react";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";
import { formFieldStyles } from "@/components/common/FormField/FormField.styles";

const FormField = ({
  name,
  label,
  type = "text",
  value,
  onChange,
  error,
  helperText,
  startIcon,
  required = false,
  multiline = false,
  rows,
  slotProps,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(false);
  const isPassword = type === "password";
  const isDate = type === "date";
  const inputType = isPassword && showPassword ? "text" : type;

  const hasValue = value !== undefined && value !== null && value !== "";
  const shrink = isDate || focused || hasValue;

  const handleFocus = (event) => {
    setFocused(true);
    if (onFocus) onFocus(event);
  };

  const handleBlur = (event) => {
    setFocused(false);
    if (onBlur) onBlur(event);
  };

  const startAdornment = startIcon ? (
    <InputAdornment position="start">
      <Box sx={formFieldStyles.iconBox}>{startIcon}</Box>
    </InputAdornment>
  ) : undefined;

  const endAdornment = isPassword ? (
    <InputAdornment position="end">
      <IconButton
        onClick={() => setShowPassword((prev) => !prev)}
        edge="end"
        size="small"
        sx={formFieldStyles.iconBox}
      >
        {showPassword ? <MdVisibility /> : <MdVisibilityOff />}
      </IconButton>
    </InputAdornment>
  ) : undefined;

  return (
    <TextField
      name={name}
      label={label}
      type={inputType}
      value={value}
      onChange={onChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      error={Boolean(error)}
      helperText={error || helperText || " "}
      required={required}
      multiline={multiline}
      rows={rows}
      fullWidth
      sx={formFieldStyles.field}
      slotProps={{
        inputLabel: { shrink },
        input: {
          startAdornment,
          endAdornment,
        },
        ...slotProps,
      }}
      {...rest}
    />
  );
};

export default FormField;
