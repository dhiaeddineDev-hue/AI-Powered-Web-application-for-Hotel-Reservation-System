import { useEffect, useMemo, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Typography,
  Skeleton,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import { LineChart } from "@mui/x-charts/LineChart";
import { BarChart } from "@mui/x-charts/BarChart";
import { PieChart } from "@mui/x-charts/PieChart";
import {
  MdAttachMoney,
  MdSavings,
  MdHotel,
  MdTrendingUp,
  MdEventAvailable,
  MdGroups,
  MdLogin,
  MdLogout,
  MdCancel,
  MdNightlight,
  MdReceiptLong,
  MdPendingActions,
  MdRepeat,
  MdWorkspacePremium,
} from "react-icons/md";
import {
  getDashboardKpis,
  getDashboardCharts,
  getReservationsReport,
  selectKpis,
  selectAnalyticsRange,
  selectCharts,
  selectReservationsReport,
  selectAnalyticsError,
  selectAnalyticsLoading,
} from "@/features/AnalyticsSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import {
  CHART_PALETTE,
  STATUS_COLORS,
  STATUS_LABELS,
  formatCurrency,
  formatCurrencyFull,
  formatPercent,
  formatNumber,
  formatShortDate,
} from "@/utils/analyticsFormat";
import KpiCard from "@/components/features/owner/KpiCard/KpiCard";
import ChartCard from "@/components/features/owner/ChartCard/ChartCard";
import ReservationsLogTable from "@/components/features/owner/ReservationsLogTable/ReservationsLogTable";
import OwnerHotelInsights from "@/components/features/owner/OwnerHotelInsights/OwnerHotelInsights";
import { ownerHomeStyles } from "@/components/pages/owner/OwnerHome/OwnerHome.styles";

const RANGE_PRESETS = {
  "7d": { label: "7 days", days: 7, granularity: "day" },
  "30d": { label: "30 days", days: 30, granularity: "day" },
  "90d": { label: "90 days", days: 90, granularity: "week" },
  "12m": { label: "12 months", days: 365, granularity: "month" },
};

const toISO = (d) => d.toISOString().slice(0, 10);

const OwnerHome = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();

  const kpis = useSelector(selectKpis);
  const range = useSelector(selectAnalyticsRange);
  const charts = useSelector(selectCharts);
  const logs = useSelector(selectReservationsReport);
  const error = useSelector(selectAnalyticsError);
  const isLoadingKpis = useSelector(
    selectAnalyticsLoading("analytics/getDashboardKpis"),
  );
  const isLoadingCharts = useSelector(
    selectAnalyticsLoading("analytics/getDashboardCharts"),
  );

  const [preset, setPreset] = useState("30d");

  const params = useMemo(() => {
    const cfg = RANGE_PRESETS[preset];
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - (cfg.days - 1));
    return {
      from: toISO(from),
      to: toISO(to),
      granularity: cfg.granularity,
    };
  }, [preset]);

  useEffect(() => {
    dispatch(getDashboardKpis({ from: params.from, to: params.to }));
    dispatch(
      getDashboardCharts({
        from: params.from,
        to: params.to,
        granularity: params.granularity,
      }),
    );
    dispatch(getReservationsReport({ from: params.from, to: params.to }));
  }, [dispatch, params]);

  const shownError = useRef(null);
  useEffect(() => {
    if (error && error !== shownError.current) {
      shownError.current = error;
      snackbar.error(error);
    }
  }, [error, snackbar]);

  const kpiList = useMemo(() => {
    if (!kpis) return [];
    return [
      {
        icon: <MdAttachMoney />,
        label: "Total Revenue",
        value: formatCurrencyFull(kpis.totalRevenue),
        trend: kpis.monthlyGrowthRate,
        accent: "#1A8754",
      },
      {
        icon: <MdSavings />,
        label: "Estimated Profit",
        value: formatCurrencyFull(kpis.estimatedProfit),
        sub: "After ~30% operating cost",
        accent: "#0B1F3A",
      },
      {
        icon: <MdEventAvailable />,
        label: "Occupancy Rate",
        value: formatPercent(kpis.occupancyRate),
        accent: "#2E6F95",
      },
      {
        icon: <MdHotel />,
        label: "ADR",
        value: formatCurrencyFull(kpis.adr),
        sub: "Average Daily Rate",
        accent: "#C9A24B",
      },
      {
        icon: <MdTrendingUp />,
        label: "RevPAR",
        value: formatCurrencyFull(kpis.revPar),
        sub: "Revenue per available room",
        accent: "#A24B6B",
      },
      {
        icon: <MdGroups />,
        label: "Total Bookings",
        value: formatNumber(kpis.totalBookings),
        sub: `${kpis.confirmedBookings} active · ${kpis.cancelledBookings} cancelled`,
        accent: "#4B6BA2",
      },
      {
        icon: <MdLogin />,
        label: "Check-ins Today",
        value: formatNumber(kpis.checkInsToday),
        accent: "#1A8754",
      },
      {
        icon: <MdLogout />,
        label: "Check-outs Today",
        value: formatNumber(kpis.checkOutsToday),
        accent: "#2E6F95",
      },
      {
        icon: <MdNightlight />,
        label: "Avg. Stay Duration",
        value: `${kpis.averageStayDuration} nights`,
        accent: "#6B8F71",
      },
      {
        icon: <MdCancel />,
        label: "Cancellations",
        value: formatNumber(kpis.cancelledBookings),
        sub: `${kpis.noShowBookings} no-shows`,
        accent: "#D9534F",
      },
      {
        icon: <MdReceiptLong />,
        label: "Paid Invoices",
        value: formatNumber(kpis.paidInvoices),
        accent: "#1A8754",
      },
      {
        icon: <MdPendingActions />,
        label: "Pending Payments",
        value: formatNumber(kpis.pendingPayments),
        sub: formatCurrencyFull(kpis.pendingPaymentsAmount),
        accent: "#C9924B",
      },
      {
        icon: <MdRepeat />,
        label: "Repeat Guests",
        value: formatPercent(kpis.repeatGuestsRate),
        accent: "#4B6BA2",
      },
      {
        icon: <MdWorkspacePremium />,
        label: "Top Room Type",
        value: kpis.topRoomType,
        sub: formatCurrencyFull(kpis.topRoomTypeRevenue),
        accent: "#C9A24B",
      },
    ];
  }, [kpis]);

  const isLoading = isLoadingKpis && !kpis;

  return (
    <Box sx={ownerHomeStyles.page}>
      <Box sx={ownerHomeStyles.header}>
        <Box>
          <Typography variant="h5" sx={ownerHomeStyles.title}>
            Dashboard
          </Typography>
          <Typography sx={ownerHomeStyles.subtitle}>
            Performance overview for your hotel.
          </Typography>
        </Box>
        <ToggleButtonGroup
          value={preset}
          exclusive
          onChange={(_, value) => value && setPreset(value)}
          size="small"
          sx={ownerHomeStyles.rangeToggle}
        >
          {Object.entries(RANGE_PRESETS).map(([key, cfg]) => (
            <ToggleButton key={key} value={key}>
              {cfg.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      {isLoading ? (
        <Box sx={ownerHomeStyles.kpiGrid}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={130}
              sx={{ borderRadius: 3 }}
            />
          ))}
        </Box>
      ) : (
        <Box sx={ownerHomeStyles.kpiGrid}>
          {kpiList.map((kpi) => (
            <KpiCard key={kpi.label} {...kpi} />
          ))}
        </Box>
      )}

      <OwnerHomeCharts
        charts={charts}
        loading={isLoadingCharts && !charts}
        granularity={params.granularity}
      />

      <OwnerHotelInsights />

      <ChartCard
        title="Reservation logs"
        subtitle="Most recent bookings in this period"
      >
        <ReservationsLogTable logs={logs} />
      </ChartCard>
    </Box>
  );
};

const OwnerHomeCharts = ({ charts, loading, granularity }) => {
  if (loading) {
    return (
      <Box sx={ownerHomeStyles.chartsGrid}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={340}
            sx={{ borderRadius: 3 }}
          />
        ))}
      </Box>
    );
  }
  if (!charts) return null;

  const revenueTrend = charts.revenueTrend || [];
  const bookingsTrend = charts.bookingsTrend || [];
  const occupancyTrend = [...(charts.occupancyTrend || [])].sort((a, b) =>
    a.period < b.period ? -1 : 1,
  );
  const cancellationsTrend = charts.cancellationsTrend || [];
  const statusDistribution = charts.statusDistribution || [];
  const revenueByRoomType = charts.revenueByRoomType || [];
  const topRooms = charts.topRooms || [];
  const paymentMethodDistribution = charts.paymentMethodDistribution || [];
  const guestSegmentDistribution = charts.guestSegmentDistribution || [];

  const revenueX = revenueTrend.map((d) => formatShortDate(d.period));
  const revenueY = revenueTrend.map((d) => d.revenue);
  const bookingsX = bookingsTrend.map((d) => formatShortDate(d.period));
  const bookingsY = bookingsTrend.map((d) => d.bookings);
  const occupancyX = occupancyTrend.map((d) => formatShortDate(d.period));
  const occupancyY = occupancyTrend.map((d) => d.roomsBooked);
  const cancelX = cancellationsTrend.map((d) => formatShortDate(d.period));
  const cancelY = cancellationsTrend.map((d) => d.cancellations);

  const statusPie = statusDistribution.map((d, i) => ({
    id: i,
    value: d.count,
    label: STATUS_LABELS[d.status] || d.status,
    color: STATUS_COLORS[d.status] || CHART_PALETTE[i % CHART_PALETTE.length],
  }));

  const paymentPie = paymentMethodDistribution.map((d, i) => ({
    id: i,
    value: d.count,
    label: d.method === "card" ? "Card" : "At property",
    color: CHART_PALETTE[i % CHART_PALETTE.length],
  }));

  const segmentPie = guestSegmentDistribution.map((d, i) => ({
    id: i,
    value: d.count,
    label: d.segment,
    color: i === 0 ? "#0B1F3A" : "#C9A24B",
  }));

  const chartH = 280;

  return (
    <Box sx={ownerHomeStyles.chartsGrid}>
      <Box sx={ownerHomeStyles.wide}>
        <ChartCard
          title="Revenue trend"
          subtitle="Revenue from active bookings over time"
          empty={revenueTrend.length === 0}
        >
          <LineChart
            height={chartH}
            xAxis={[
              {
                scaleType: "point",
                data: revenueX,
                tickLabelStyle: { fontSize: 11 },
              },
            ]}
            series={[
              {
                data: revenueY,
                label: "Revenue",
                color: "#1A8754",
                area: true,
                showMark: revenueY.length < 30,
                valueFormatter: (v) => formatCurrencyFull(v),
              },
            ]}
            margin={{ left: 50, right: 50, top: 16, bottom: 40 }}
            sx={ownerHomeStyles.chartArea}
          />
        </ChartCard>
      </Box>

      <ChartCard
        title="Bookings trend"
        subtitle="Number of bookings per period"
        empty={bookingsTrend.length === 0}
      >
        <BarChart
          height={chartH}
          xAxis={[
            {
              scaleType: "band",
              data: bookingsX,
              tickLabelStyle: { fontSize: 11 },
            },
          ]}
          grid={{ horizontal: true }}
          series={[{ data: bookingsY, label: "Bookings", color: "#0B1F3A" }]}
          margin={{ left: 50, right: 50, top: 16, bottom: 40 }}
          sx={ownerHomeStyles.chartFull}
        />
      </ChartCard>

      <ChartCard
        title="Booking status"
        subtitle="Distribution by reservation status"
        empty={statusPie.length === 0}
      >
        <PieChart
          height={chartH}
          series={[
            {
              data: statusPie,
              innerRadius: 55,
              paddingAngle: 2,
              cornerRadius: 4,
            },
          ]}
          margin={{ top: 8, bottom: 8 }}
        />
      </ChartCard>

      <ChartCard
        title="Occupancy trend"
        subtitle="Rooms booked by check-in date"
        empty={occupancyTrend.length === 0}
      >
        <LineChart
          height={chartH}
          xAxis={[
            {
              scaleType: "point",
              data: occupancyX,
              tickLabelStyle: { fontSize: 11 },
            },
          ]}
          series={[
            {
              data: occupancyY,
              label: "Rooms booked",
              color: "#2E6F95",
              area: true,
              showMark: occupancyY.length < 30,
            },
          ]}
          margin={{ left: 50, right: 50, top: 16, bottom: 40 }}
          sx={ownerHomeStyles.chartAreaBlue}
        />
      </ChartCard>

      <ChartCard
        title="Revenue by room type"
        subtitle="Which rooms earn the most"
        empty={revenueByRoomType.length === 0}
      >
        <BarChart
          height={chartH}
          layout="horizontal"
          yAxis={[
            {
              scaleType: "band",
              data: revenueByRoomType.map((d) => d.roomType),
              tickLabelStyle: { fontSize: 11,textAnchor: "end" },
            },
          ]}
          series={[
            {
              data: revenueByRoomType.map((d) => d.revenue),
              label: "Revenue",
              color: "#C9A24B",
              valueFormatter: (v) => formatCurrencyFull(v),
            },
          ]}
          margin={{ left: 50, right: 50, top: 16, bottom: 28 }}
          sx={ownerHomeStyles.chartFull}
        />
      </ChartCard>

      <ChartCard
        title="Top performing rooms"
        subtitle="By number of bookings"
        empty={topRooms.length === 0}
      >
        <BarChart
          height={chartH}
          xAxis={[
            {
              scaleType: "band",
              data: topRooms.map((d) => d.roomType),
              tickLabelStyle: { fontSize: 11},
            },
          ]}
          series={[
            {
              data: topRooms.map((d) => d.bookings),
              label: "Bookings",
              color: "#4B6BA2",
            },
          ]}
          grid={{ horizontal: true }}
          margin={{ left: 50, right: 50, top: 16, bottom: 60 }}
          sx={ownerHomeStyles.chartFull}
        />
      </ChartCard>

      <ChartCard
        title="Payment methods"
        subtitle="How guests pay"
        empty={paymentPie.length === 0}
      >
        <PieChart
          height={chartH}
          series={[{ data: paymentPie, paddingAngle: 2, cornerRadius: 4 }]}
          margin={{ top: 8, bottom: 8 }}
        />
      </ChartCard>

      <ChartCard
        title="Guest segments"
        subtitle="Business vs leisure travelers"
        empty={segmentPie.length === 0}
      >
        <PieChart
          height={chartH}
          series={[
            {
              data: segmentPie,
              innerRadius: 55,
              paddingAngle: 2,
              cornerRadius: 4,
            },
          ]}
          margin={{ top: 8, bottom: 8 }}
        />
      </ChartCard>

      <ChartCard
        title="Cancellations trend"
        subtitle="Cancelled bookings over time"
        empty={cancellationsTrend.length === 0}
      >
        <LineChart
          height={chartH}
          xAxis={[
            {
              scaleType: "point",
              data: cancelX,
              tickLabelStyle: { fontSize: 11 },
            },
          ]}
          series={[{ data: cancelY, label: "Cancellations", color: "#D9534F" }]}
          margin={{ left: 50, right: 50, top: 16, bottom: 40 }}
          sx={ownerHomeStyles.chartFull}
        />
      </ChartCard>
    </Box>
  );
};

export default OwnerHome;
