import { Box, Typography } from "@mui/material";
import { chartCardStyles } from "@/components/features/owner/ChartCard/ChartCard.styles";

const ChartCard = ({ title, subtitle, action, children, empty }) => (
  <Box sx={chartCardStyles.card}>
    <Box sx={chartCardStyles.header}>
      <Box>
        <Typography sx={chartCardStyles.title}>{title}</Typography>
        {subtitle ? (
          <Typography sx={chartCardStyles.subtitle}>{subtitle}</Typography>
        ) : null}
      </Box>
      {action ? <Box>{action}</Box> : null}
    </Box>
    <Box sx={chartCardStyles.body}>
      {empty ? (
        <Box sx={chartCardStyles.empty}>
          <Typography sx={chartCardStyles.emptyText}>
            No data for this period.
          </Typography>
        </Box>
      ) : (
        children
      )}
    </Box>
  </Box>
);

export default ChartCard;
