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
  MdAccountBalance,
  MdGroups,
  MdApartment,
  MdSupervisorAccount,
  MdPerson,
  MdEventAvailable,
  MdHotel,
  MdCancel,
  MdReceiptLong,
  MdTrendingUp,
  MdPersonAdd,
  MdDomainVerification,
  MdPendingActions,
} from "react-icons/md";
import {
  getAdminKpis,
  getAdminCharts,
  getAdminReservationsReport,
  getAuthRecordsReport,
  selectAdminKpis,
  selectAdminCharts,
  selectAdminReservationsReport,
  selectAuthRecords,
  selectAnalyticsError,
  selectAnalyticsLoading,
} from "@/features/AnalyticsSlice";
import { getAllHotels, selectAllHotels } from "@/features/HotelSlice";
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
import AdminReservationsLogTable from "@/components/features/admin/AdminReservationsLogTable/AdminReservationsLogTable";
import AuthRecordsTable from "@/components/features/admin/AuthRecordsTable/AuthRecordsTable";
import HotelInsights from "@/components/features/admin/HotelInsights/HotelInsights";
import { adminHomeStyles } from "@/components/pages/admin/AdminHome/AdminHome.styles";

const RANGE_PRESETS = {
  "7d": { label: "7 days", days: 7, granularity: "day" },
  "30d": { label: "30 days", days: 30, granularity: "day" },
  "90d": { label: "90 days", days: 90, granularity: "week" },
  "12m": { label: "12 months", days: 365, granularity: "month" },
};

const toISO = (d) => d.toISOString().slice(0, 10);

const AdminHome = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();

  const kpis = useSelector(selectAdminKpis);
  const charts = useSelector(selectAdminCharts);
  const reservationsLog = useSelector(selectAdminReservationsReport);
  const authRecords = useSelector(selectAuthRecords);
  const hotels = useSelector(selectAllHotels);
  const error = useSelector(selectAnalyticsError);
  const isLoadingKpis = useSelector(
    selectAnalyticsLoading("analytics/getAdminKpis"),
  );
  const isLoadingCharts = useSelector(
    selectAnalyticsLoading("analytics/getAdminCharts"),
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
    dispatch(getAdminKpis({ from: params.from, to: params.to }));
    dispatch(
      getAdminCharts({
        from: params.from,
        to: params.to,
        granularity: params.granularity,
      }),
    );
    dispatch(getAdminReservationsReport({ from: params.from, to: params.to }));
  }, [dispatch, params]);

  const didFetchStatic = useRef(false);
  useEffect(() => {
    if (didFetchStatic.current) return;
    didFetchStatic.current = true;
    dispatch(getAuthRecordsReport({ limit: 20 }));
    dispatch(getAllHotels());
  }, [dispatch]);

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
        icon: <MdAccountBalance />,
        label: "Platform Commission",
        value: formatCurrencyFull(kpis.platformCommission),
        sub: "10% of platform revenue",
        accent: "#C9A24B",
      },
      {
        icon: <MdGroups />,
        label: "Total Bookings",
        value: formatNumber(kpis.totalBookings),
        accent: "#2E6F95",
      },
      {
        icon: <MdReceiptLong />,
        label: "Avg. Booking Value",
        value: formatCurrencyFull(kpis.averageBookingValue),
        accent: "#4B6BA2",
      },
      {
        icon: <MdApartment />,
        label: "Total Hotels",
        value: formatNumber(kpis.totalHotels),
        sub: `${kpis.activeHotels} active`,
        accent: "#0B1F3A",
      },
      {
        icon: <MdSupervisorAccount />,
        label: "Total Owners",
        value: formatNumber(kpis.totalOwners),
        accent: "#2E6F95",
      },
      {
        icon: <MdPerson />,
        label: "Total Guests",
        value: formatNumber(kpis.totalGuests),
        accent: "#6B8F71",
      },
      {
        icon: <MdPersonAdd />,
        label: "New Users",
        value: formatNumber(kpis.newUsers),
        sub: `${kpis.newGuests} guests · ${kpis.newOwners} owners`,
        accent: "#1A8754",
      },
      {
        icon: <MdEventAvailable />,
        label: "Occupancy Rate",
        value: formatPercent(kpis.occupancyRate),
        accent: "#2E6F95",
      },
      {
        icon: <MdHotel />,
        label: "Average ADR",
        value: formatCurrencyFull(kpis.averageAdr),
        sub: "Platform-wide",
        accent: "#C9A24B",
      },
      {
        icon: <MdCancel />,
        label: "Cancellation Rate",
        value: formatPercent(kpis.cancellationRate),
        accent: "#D9534F",
      },
      {
        icon: <MdDomainVerification />,
        label: "Active Hotels",
        value: formatNumber(kpis.activeHotels),
        sub: `of ${kpis.totalHotels} total`,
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
        icon: <MdTrendingUp />,
        label: "Monthly Growth",
        value: formatPercent(kpis.monthlyGrowthRate),
        accent: "#4B6BA2",
      },
    ];
  }, [kpis]);

  const isLoading = isLoadingKpis && !kpis;

  return (
    <Box sx={adminHomeStyles.page}>
      <Box sx={adminHomeStyles.header}>
        <Box>
          <Typography variant="h5" sx={adminHomeStyles.title}>
            Platform Dashboard
          </Typography>
          <Typography sx={adminHomeStyles.subtitle}>
            Overview of the entire Hotel Reservation System.
          </Typography>
        </Box>
        <ToggleButtonGroup
          value={preset}
          exclusive
          onChange={(_, value) => value && setPreset(value)}
          size="small"
          sx={adminHomeStyles.rangeToggle}
        >
          {Object.entries(RANGE_PRESETS).map(([key, cfg]) => (
            <ToggleButton key={key} value={key}>
              {cfg.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      {isLoading ? (
        <Box sx={adminHomeStyles.kpiGrid}>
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
        <Box sx={adminHomeStyles.kpiGrid}>
          {kpiList.map((kpi) => (
            <KpiCard key={kpi.label} {...kpi} />
          ))}
        </Box>
      )}

      <AdminHomeCharts charts={charts} loading={isLoadingCharts && !charts} />

      <HotelInsights hotels={Array.isArray(hotels) ? hotels : []} />

      <Box sx={adminHomeStyles.reportsGrid}>
        <ChartCard
          title="Recent reservations"
          subtitle="Latest bookings across the platform"
        >
          <AdminReservationsLogTable logs={reservationsLog} />
        </ChartCard>

        <ChartCard
          title="Authentication activity"
          subtitle="Recent sign-ups, logins, and logouts"
        >
          <AuthRecordsTable records={authRecords} />
        </ChartCard>
      </Box>
    </Box>
  );
};

const AdminHomeCharts = ({ charts, loading }) => {
  if (loading) {
    return (
      <Box sx={adminHomeStyles.chartsGrid}>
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
  const cancellationsTrend = charts.cancellationsTrend || [];
  const userGrowth = charts.userGrowth || { guests: [], owners: [] };
  const statusDistribution = charts.statusDistribution || [];
  const paymentMethodDistribution = charts.paymentMethodDistribution || [];
  const guestSegmentDistribution = charts.guestSegmentDistribution || [];
  const topHotels = charts.topHotels || [];
  const topOwners = charts.topOwners || [];
  const revenueByCountry = charts.revenueByCountry || [];
  const hotelsPerCountry = charts.hotelsPerCountry || [];

  const revenueX = revenueTrend.map((d) => formatShortDate(d.period));
  const revenueY = revenueTrend.map((d) => d.revenue);
  const bookingsX = bookingsTrend.map((d) => formatShortDate(d.period));
  const bookingsY = bookingsTrend.map((d) => d.bookings);
  const cancelX = cancellationsTrend.map((d) => formatShortDate(d.period));
  const cancelY = cancellationsTrend.map((d) => d.cancellations);

  const growthMonths = Array.from(
    new Set([
      ...userGrowth.guests.map((d) => d.period),
      ...userGrowth.owners.map((d) => d.period),
    ]),
  ).sort();
  const guestByPeriod = {};
  userGrowth.guests.forEach((d) => {
    guestByPeriod[d.period] = d.count;
  });
  const ownerByPeriod = {};
  userGrowth.owners.forEach((d) => {
    ownerByPeriod[d.period] = d.count;
  });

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
    <Box sx={adminHomeStyles.chartsGrid}>
      <Box sx={adminHomeStyles.wide}>
        <ChartCard
          title="Revenue trend"
          subtitle="Platform revenue over time"
          empty={revenueTrend.length === 0}
        >
          <LineChart
            height={chartH}
            xAxis={[
              {
                scaleType: "point",
                data: revenueX,
                tickLabelStyle: { fontSize: 11, textAnchor: "end" },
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
            sx={adminHomeStyles.chartArea}
          />
        </ChartCard>
      </Box>

      <ChartCard
        title="Bookings trend"
        subtitle="Bookings over time"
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
          series={[{ data: bookingsY, label: "Bookings", color: "#0B1F3A" }]}
          grid={{ horizontal: true }}
          margin={{ left: 50, right: 50, top: 16, bottom: 40 }}
          sx={adminHomeStyles.chartFull}
        />
      </ChartCard>

      <ChartCard
        title="User growth"
        subtitle="New guests and owners over time"
        empty={growthMonths.length === 0}
      >
        <LineChart
          height={chartH}
          xAxis={[
            {
              scaleType: "point",
              data: growthMonths.map(formatShortDate),
              tickLabelStyle: { fontSize: 11 },
            },
          ]}
          series={[
            {
              data: growthMonths.map((m) => guestByPeriod[m] ?? 0),
              label: "Guests",
              color: "#2E6F95",
              showMark: growthMonths.length < 30,
            },
            {
              data: growthMonths.map((m) => ownerByPeriod[m] ?? 0),
              label: "Owners",
              color: "#C9A24B",
              showMark: growthMonths.length < 30,
            },
          ]}
          margin={{ left: 50, right: 50, top: 16, bottom: 40 }}
          sx={adminHomeStyles.chartFull}
        />
      </ChartCard>

      <ChartCard
        title="Top hotels by revenue"
        subtitle="Best performing hotels"
        empty={topHotels.length === 0}
      >
        <BarChart
          height={chartH}
          layout="horizontal"
          yAxis={[
            {
              scaleType: "band",
              data: topHotels.map((d) => d.hotel),
              tickLabelStyle: { fontSize: 11, textAnchor: "end" },
            },
          ]}
          series={[
            {
              data: topHotels.map((d) => d.revenue),
              label: "Revenue",
              color: "#C9A24B",
              valueFormatter: (v) => formatCurrencyFull(v),
            },
          ]}
          grid={{ vertical: true }}
          margin={{ left: 50, right: 50, top: 16, bottom: 28 }}
          sx={adminHomeStyles.chartFull}
        />
      </ChartCard>

      <ChartCard
        title="Top owners by revenue"
        subtitle="Highest earning owners"
        empty={topOwners.length === 0}
      >
        <BarChart
          height={chartH}
          layout="horizontal"
          yAxis={[
            {
              scaleType: "band",
              data: topOwners.map((d) => d.owner),
              tickLabelStyle: { fontSize: 11, textAnchor: "end" },
            },
          ]}
          series={[
            {
              data: topOwners.map((d) => d.revenue),
              label: "Revenue",
              color: "#2E6F95",
              valueFormatter: (v) => formatCurrencyFull(v),
            },
          ]}
          grid={{ vertical: true }}
          margin={{ left: 50, right: 50, top: 16, bottom: 28 }}
          sx={adminHomeStyles.chartFull}
        />
      </ChartCard>

      <ChartCard
        title="Revenue by country"
        subtitle="Where revenue comes from"
        empty={revenueByCountry.length === 0}
      >
        <BarChart
          height={chartH}
          xAxis={[
            {
              scaleType: "band",
              data: revenueByCountry.map((d) => d.country),
              tickLabelStyle: { fontSize: 11 },
            },
          ]}
          series={[
            {
              data: revenueByCountry.map((d) => d.revenue),
              label: "Revenue",
              color: "#1A8754",
              valueFormatter: (v) => formatCurrencyFull(v),
            },
          ]}
          grid={{ horizontal: true }}
          margin={{ left: 50, right: 50, top: 16, bottom: 60 }}
          sx={adminHomeStyles.chartFull}
        />
      </ChartCard>

      <ChartCard
        title="Booking status"
        subtitle="Distribution across the platform"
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
        subtitle="Business vs leisure"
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
        title="Hotels per country"
        subtitle="Geographic distribution"
        empty={hotelsPerCountry.length === 0}
      >
        <BarChart
          height={chartH}
          xAxis={[
            {
              scaleType: "band",
              data: hotelsPerCountry.map((d) => d.country),
              tickLabelStyle: { fontSize: 11 },
            },
          ]}
          series={[
            {
              data: hotelsPerCountry.map((d) => d.count),
              label: "Hotels",
              color: "#4B6BA2",
            },
          ]}
          margin={{ left: 50, right: 50, top: 16, bottom: 60 }}
          sx={adminHomeStyles.chartFull}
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
          series={[
            {
              data: cancelY,
              label: "Cancellations",
              color: "#D9534F",
            },
          ]}
          margin={{ left: 50, right: 50, top: 16, bottom: 40 }}
          sx={adminHomeStyles.chartFull}
        />
      </ChartCard>
    </Box>
  );
};

export default AdminHome;
