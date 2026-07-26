import { Box, Typography, Tooltip } from "@mui/material";
import { MdInfoOutline } from "react-icons/md";
import { metricCardStyles } from "@/components/features/admin/MetricCard/MetricCard.styles";

const MetricCard = ({ label, value, hint, accent, highlight }) => (
  <Box sx={metricCardStyles.card(highlight, accent)}>
    <Box sx={metricCardStyles.labelRow}>
      <Typography sx={metricCardStyles.label}>{label}</Typography>
      {hint ? (
        <Tooltip title={hint} arrow>
          <Box sx={metricCardStyles.infoIcon}>
            <MdInfoOutline size={15} />
          </Box>
        </Tooltip>
      ) : null}
    </Box>
    <Typography sx={metricCardStyles.value(accent)}>{value}</Typography>
  </Box>
);

export default MetricCard;
