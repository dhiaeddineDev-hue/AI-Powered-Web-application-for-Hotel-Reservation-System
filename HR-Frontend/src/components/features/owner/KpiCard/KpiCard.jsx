import { Box, Typography } from "@mui/material";
import { MdTrendingUp, MdTrendingDown } from "react-icons/md";
import { kpiCardStyles } from "@/components/features/owner/KpiCard/KpiCard.styles";

const KpiCard = ({ icon, label, value, sub, trend, accent }) => {
  const showTrend = typeof trend === "number" && !Number.isNaN(trend);
  const trendUp = showTrend && trend >= 0;

  return (
    <Box sx={kpiCardStyles.card}>
      <Box sx={kpiCardStyles.top}>
        <Box sx={kpiCardStyles.iconWrap(accent)}>{icon}</Box>
        {showTrend ? (
          <Box sx={kpiCardStyles.trend(trendUp)}>
            {trendUp ? (
              <MdTrendingUp size={16} />
            ) : (
              <MdTrendingDown size={16} />
            )}
            <Typography sx={kpiCardStyles.trendText}>
              {trend > 0 ? "+" : ""}
              {trend}%
            </Typography>
          </Box>
        ) : null}
      </Box>
      <Typography sx={kpiCardStyles.value}>{value}</Typography>
      <Typography sx={kpiCardStyles.label}>{label}</Typography>
      {sub ? <Typography sx={kpiCardStyles.sub}>{sub}</Typography> : null}
    </Box>
  );
};

export default KpiCard;
