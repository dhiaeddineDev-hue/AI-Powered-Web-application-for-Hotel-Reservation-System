import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Typography, TextField, MenuItem, Skeleton } from "@mui/material";
import { LineChart } from "@mui/x-charts/LineChart";
import { PieChart } from "@mui/x-charts/PieChart";
import {
  getHotelPricePredictions,
  getHotelSentiment,
  selectHotelPricePredictions,
  selectHotelSentiment,
  selectAnalyticsLoading,
} from "@/features/AnalyticsSlice";
import { CHART_PALETTE, formatShortDate } from "@/utils/analyticsFormat";
import ChartCard from "@/components/features/owner/ChartCard/ChartCard";
import { hotelInsightsStyles } from "@/components/features/admin/HotelInsights/HotelInsights.styles";

const SENTIMENT_COLORS = {
  positive: "#1A8754",
  neutral: "#C9A24B",
  negative: "#D9534F",
};
const SENTIMENT_LABELS = {
  positive: "Positive",
  neutral: "Neutral",
  negative: "Negative",
};

const monthLabel = (period) => {
  if (!period) return "";
  const d = new Date(`${period}-01`);
  return d.toLocaleDateString(undefined, { month: "short", year: "2-digit" });
};

const HotelInsights = ({ hotels }) => {
  const dispatch = useDispatch();
  const predictions = useSelector(selectHotelPricePredictions);
  const sentiment = useSelector(selectHotelSentiment);
  const loadingPP = useSelector(
    selectAnalyticsLoading("analytics/getHotelPricePredictions"),
  );
  const loadingSA = useSelector(
    selectAnalyticsLoading("analytics/getHotelSentiment"),
  );

  const [hotelId, setHotelId] = useState("");

  useEffect(() => {
    if (!hotelId && hotels.length > 0) {
      setHotelId(hotels[0]._id);
    }
  }, [hotels, hotelId]);

  useEffect(() => {
    if (hotelId) {
      dispatch(getHotelPricePredictions({ hotelId }));
      dispatch(getHotelSentiment(hotelId));
    }
  }, [dispatch, hotelId]);

  const series = predictions.series || [];
  const allMonths = Array.from(
    new Set(series.flatMap((s) => s.points.map((p) => p.month))),
  ).sort();

  const lineSeries = series.map((s, i) => {
    const priceByMonth = {};
    s.points.forEach((p) => {
      priceByMonth[p.month] = p.price;
    });
    return {
      data: allMonths.map((m) => priceByMonth[m] ?? null),
      label: s.roomType,
      color: CHART_PALETTE[i % CHART_PALETTE.length],
      curve: "monotoneX",
      connectNulls: true,
      showMark: true,
    };
  });

  const sentimentData = (sentiment.distribution || [])
    .filter((d) => d.count > 0)
    .map((d, i) => ({
      id: i,
      value: d.count,
      label: SENTIMENT_LABELS[d.sentiment] || d.sentiment,
      color: SENTIMENT_COLORS[d.sentiment] || CHART_PALETTE[i],
    }));

  return (
    <Box sx={hotelInsightsStyles.wrap}>
      <Box sx={hotelInsightsStyles.header}>
        <Box>
          <Typography sx={hotelInsightsStyles.title}>
            Per-hotel AI insights
          </Typography>
          <Typography sx={hotelInsightsStyles.subtitle}>
            Price forecasts and review sentiment for a selected hotel.
          </Typography>
        </Box>
        <TextField
          select
          size="small"
          label="Hotel"
          value={hotelId}
          onChange={(e) => setHotelId(e.target.value)}
          sx={hotelInsightsStyles.select}
        >
          {hotels.length === 0 ? (
            <MenuItem disabled value="">
              No hotels
            </MenuItem>
          ) : null}
          {hotels.map((h) => (
            <MenuItem key={h._id} value={h._id}>
              {h.name}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      <Box sx={hotelInsightsStyles.grid}>
        <Box sx={hotelInsightsStyles.wide}>
          <ChartCard
            title="Price prediction by room type"
            subtitle="Forecasted nightly price over the next 12 months"
            empty={!loadingPP && lineSeries.length === 0}
          >
            {loadingPP ? (
              <Skeleton variant="rounded" height={280} />
            ) : lineSeries.length > 0 ? (
              <LineChart
                height={300}
                xAxis={[
                  {
                    scaleType: "point",
                    data: allMonths.map(monthLabel),
                    tickLabelStyle: { fontSize: 11 },
                  },
                ]}
                series={lineSeries}
                grid={{ vertical: true, horizontal: true }}
                margin={{ left: 50, right: 50, top: 40, bottom: 40 }}
                sx={hotelInsightsStyles.chartFull}
                slotProps={{
                  legend: {
                    direction: "row",
                    position: { vertical: "top", horizontal: "middle" },
                  },
                }}
              />
            ) : null}
          </ChartCard>
        </Box>

        <ChartCard
          title="Review sentiment"
          subtitle={`Based on ${sentiment.total || 0} analyzed review${
            sentiment.total === 1 ? "" : "s"
          }`}
          empty={!loadingSA && sentimentData.length === 0}
        >
          {loadingSA ? (
            <Skeleton variant="circular" width={200} height={200} />
          ) : sentimentData.length > 0 ? (
            <PieChart
              height={300}
              series={[
                {
                  data: sentimentData,
                  innerRadius: 60,
                  paddingAngle: 2,
                  cornerRadius: 4,
                },
              ]}
              margin={{ top: 8, bottom: 8 }}
            />
          ) : null}
        </ChartCard>
      </Box>
    </Box>
  );
};

export default HotelInsights;
