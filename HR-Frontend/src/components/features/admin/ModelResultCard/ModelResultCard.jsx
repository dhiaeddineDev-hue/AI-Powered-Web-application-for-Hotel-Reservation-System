import { Box, Typography, Chip } from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";
import { modelResultCardStyles } from "@/components/features/admin/ModelResultCard/ModelResultCard.styles";

const ModelResultCard = ({
  icon,
  accent,
  name,
  algorithm,
  task,
  description,
  dataset,
  metrics,
  chart,
  children,
}) => (
  <Box sx={modelResultCardStyles.card}>
    <Box sx={modelResultCardStyles.header}>
      <Box sx={modelResultCardStyles.iconWrap(accent)}>{icon}</Box>
      <Box sx={modelResultCardStyles.headerText}>
        <Box sx={modelResultCardStyles.titleRow}>
          <Typography sx={modelResultCardStyles.name}>{name}</Typography>
          <Chip
            label={algorithm}
            size="small"
            sx={modelResultCardStyles.algoChip(accent)}
          />
        </Box>
        <Typography sx={modelResultCardStyles.task}>{task}</Typography>
      </Box>
    </Box>

    <Typography sx={modelResultCardStyles.description}>
      {description}
    </Typography>

    <Box sx={modelResultCardStyles.datasetRow}>
      <Typography sx={modelResultCardStyles.datasetLabel}>Dataset</Typography>
      <Typography sx={modelResultCardStyles.datasetValue}>{dataset}</Typography>
    </Box>

    <Box sx={modelResultCardStyles.metricsGrid}>{metrics}</Box>

    {chart ? (
      <Box sx={modelResultCardStyles.chartSection}>
        <Typography sx={modelResultCardStyles.chartTitle}>
          {chart.title}
        </Typography>
        <BarChart
          height={260}
          xAxis={[
            {
              scaleType: "band",
              data: chart.labels,
              tickLabelStyle: { fontSize: 11 },
            },
          ]}
          yAxis={[{ min: 0, max: chart.max }]}
          series={[
            {
              data: chart.values,
              color: accent,
              valueFormatter: chart.valueFormatter,
            },
          ]}
          margin={{ left: 20, right: 20, top: 16, bottom: 40 }}
        />
      </Box>
    ) : null}

    {children}
  </Box>
);

export default ModelResultCard;
