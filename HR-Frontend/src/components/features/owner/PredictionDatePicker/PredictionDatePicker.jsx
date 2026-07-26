import { Box, Typography, TextField } from "@mui/material";
import { MdInsights } from "react-icons/md";
import { predictionDatePickerStyles } from "@/components/features/owner/PredictionDatePicker/PredictionDatePicker.styles";

const todayISO = () => new Date().toISOString().slice(0, 10);

const PredictionDatePicker = ({ value, onChange }) => {
  return (
    <Box sx={predictionDatePickerStyles.wrap}>
      <Box sx={predictionDatePickerStyles.label}>
        <MdInsights size={22} />
        <Box>
          <Typography sx={predictionDatePickerStyles.title}>
            Price prediction
          </Typography>
          <Typography sx={predictionDatePickerStyles.hint}>
            Pick a future check-in date to forecast room prices.
          </Typography>
        </Box>
      </Box>
      <TextField
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        slotProps={{
          inputLabel: { shrink: true },
          htmlInput: { min: todayISO() },
        }}
        sx={predictionDatePickerStyles.field}
      />
    </Box>
  );
};

export default PredictionDatePicker;
