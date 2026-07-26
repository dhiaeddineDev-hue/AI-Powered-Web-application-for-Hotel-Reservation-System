import { useState } from "react";
import {
  TextField,
  MenuItem,
  Box,
  Typography,
  InputAdornment,
} from "@mui/material";
import { MdPublic } from "react-icons/md";
import { countries, flagUrl } from "@/utils/countries";
import { countrySelectStyles } from "@/components/common/CountrySelect/CountrySelect.styles";

const CountrySelect = ({ name, label = "Country", value, onChange, error }) => {
  const [focused, setFocused] = useState(false);
  const hasValue = value !== undefined && value !== null && value !== "";
  const shrink = focused || hasValue;

  const startAdornment = !hasValue ? (
    <InputAdornment position="start">
      <Box sx={countrySelectStyles.iconBox}>
        <MdPublic />
      </Box>
    </InputAdornment>
  ) : undefined;

  return (
    <TextField
      select
      name={name}
      label={label}
      value={value}
      onChange={onChange}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      error={Boolean(error)}
      helperText={error || " "}
      fullWidth
      sx={countrySelectStyles.field}
      slotProps={{
        inputLabel: { shrink },
        input: { startAdornment },
        select: {
          MenuProps: {
            slotProps: { paper: { sx: countrySelectStyles.menuPaper } },
          },
          renderValue: (selected) => {
            const country = countries.find((c) => c.name === selected);
            if (!country) return "";
            return (
              <Box sx={countrySelectStyles.selectedValue}>
                <Box
                  component="img"
                  src={flagUrl(country.code)}
                  alt=""
                  sx={countrySelectStyles.flagImg}
                />
                <span>{country.name}</span>
              </Box>
            );
          },
        },
      }}
    >
      {countries.map((country) => (
        <MenuItem key={country.code} value={country.name}>
          <Box sx={countrySelectStyles.option}>
            <Box
              component="img"
              src={flagUrl(country.code)}
              alt=""
              sx={countrySelectStyles.flagImg}
            />
            <Typography component="span" sx={countrySelectStyles.optionName}>
              {country.name}
            </Typography>
          </Box>
        </MenuItem>
      ))}
    </TextField>
  );
};

export default CountrySelect;
