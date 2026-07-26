import { useState } from "react";
import {
  Box,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  Typography,
} from "@mui/material";
import { countries, flagUrl } from "@/utils/countries";
import { phoneFieldStyles } from "@/components/common/PhoneField/PhoneField.styles";

const PhoneField = ({ dial, number, onDialChange, onNumberChange, error }) => {
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const hasValue = number !== undefined && number !== null && number !== "";
  const shrink = focused || hasValue;
  const handleNumberChange = (event) => {
    const digitsOnly = event.target.value.replace(/[^0-9]/g, "");
    onNumberChange(digitsOnly);
  };

  const dialSelect =
    !number ? (
      <InputAdornment position="start" sx={phoneFieldStyles.adornment}>
        <Select
          value={dial}
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          onChange={(event) => onDialChange(event.target.value)}
          variant="standard"
          disableUnderline
          sx={phoneFieldStyles.dialSelect}
          slotProps={{ paper: { sx: phoneFieldStyles.menuPaper } }}
          renderValue={(selectedDial) => {
            const country = countries.find((c) => c.dial === selectedDial);
            return (
              <Box sx={phoneFieldStyles.selectedValue}>
                <Box
                  component="img"
                  src={flagUrl(country?.code)}
                  alt=""
                  sx={phoneFieldStyles.flagImg}
                />
                <Typography component="span" sx={phoneFieldStyles.dialText}>
                  {selectedDial}
                </Typography>
              </Box>
            );
          }}
        >
          {countries.map((country) => (
            <MenuItem key={country.code} value={country.dial}>
              <Box sx={phoneFieldStyles.option}>
                <Box
                  component="img"
                  src={flagUrl(country.code)}
                  alt=""
                  sx={phoneFieldStyles.flagImg}
                />
                <Typography component="span" sx={phoneFieldStyles.optionName}>
                  {country.name}
                </Typography>
                <Typography component="span" sx={phoneFieldStyles.optionDial}>
                  {country.dial}
                </Typography>
              </Box>
            </MenuItem>
          ))}
        </Select>
      </InputAdornment>
    ) : undefined;

  return (
    <Box sx={phoneFieldStyles.wrapper}>
      <TextField
        label="Phone number"
        value={number}
        onChange={handleNumberChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        error={Boolean(error)}
        helperText={error || " "}
        fullWidth
        sx={phoneFieldStyles.field}
        slotProps={{
          inputLabel: { shrink },
          htmlInput: { inputMode: "numeric", pattern: "[0-9]*" },
          input: { startAdornment: dialSelect },
        }}
      />
    </Box>
  );
};

export default PhoneField;
