import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Skeleton } from "@mui/material";
import { LineChart } from "@mui/x-charts/LineChart";
import { PieChart } from "@mui/x-charts/PieChart";
import {
  getMyHotelPricePredictions,
  getMyHotelSentiment,
  selectMyHotelPricePredictions,
  selectMyHotelSentiment,
  selectAnalyticsLoading,
} from "@/features/AnalyticsSlice";
import { CHART_PALETTE } from "@/utils/analyticsFormat";
import ChartCard from "@/components/features/owner/ChartCard/ChartCard";
import { ownerHotelInsightsStyles } from "@/components/features/owner/OwnerHotelInsights/OwnerHotelInsights.styles";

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

const OwnerHotelInsights = () => {
  const dispatch = useDispatch();
  const predictions = useSelector(selectMyHotelPricePredictions);
  const sentiment = useSelector(selectMyHotelSentiment);
  const loadingPP = useSelector(
    selectAnalyticsLoading("analytics/getMyHotelPricePredictions"),
  );
  const loadingSA = useSelector(
    selectAnalyticsLoading("analytics/getMyHotelSentiment"),
  );

  const didFetch = useRef(false);
  useEffect(() => {
    if (didFetch.current) return;
    didFetch.current = true;
    dispatch(getMyHotelPricePredictions());
    dispatch(getMyHotelSentiment());
  }, [dispatch]);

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
    <Box sx={ownerHotelInsightsStyles.grid}>
      <Box sx={ownerHotelInsightsStyles.wide}>
        <ChartCard
          title="Price prediction by room type"
          subtitle="Forecasted nightly price over the next 12 months"
          empty={!loadingPP && lineSeries.length === 0}
        >
          {loadingPP ? (
            <Skeleton variant="rounded" height={300} />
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
              margin={{ left: 50, right: 50, top: 16, bottom: 60 }}
              sx={ownerHotelInsightsStyles.chartFull}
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
  );
};

export default OwnerHotelInsights;
