import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "@/app/axios";
import { extractError } from "@/utils/extractError";

const buildQuery = (params = {}) => {
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      usp.append(key, value);
    }
  });
  const qs = usp.toString();
  return qs ? `?${qs}` : "";
};

export const getDashboardKpis = createAsyncThunk(
  "analytics/getDashboardKpis",
  async (params, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(`/analytics/kpis${buildQuery(params)}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getDashboardCharts = createAsyncThunk(
  "analytics/getDashboardCharts",
  async (params, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        `/analytics/charts${buildQuery(params)}`,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getReservationsReport = createAsyncThunk(
  "analytics/getReservationsReport",
  async (params, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        `/analytics/reports/reservations${buildQuery(params)}`,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getMyHotelPricePredictions = createAsyncThunk(
  "analytics/getMyHotelPricePredictions",
  async (params, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        `/analytics/myHotel/pricePredictions${buildQuery(params || {})}`,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getMyHotelSentiment = createAsyncThunk(
  "analytics/getMyHotelSentiment",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(`/analytics/myHotel/sentiment`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getAdminKpis = createAsyncThunk(
  "analytics/getAdminKpis",
  async (params, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        `/analytics/admin/kpis${buildQuery(params)}`,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getAdminCharts = createAsyncThunk(
  "analytics/getAdminCharts",
  async (params, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        `/analytics/admin/charts${buildQuery(params)}`,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getHotelPricePredictions = createAsyncThunk(
  "analytics/getHotelPricePredictions",
  async ({ hotelId, from }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        `/analytics/admin/pricePredictions/${hotelId}${buildQuery({ from })}`,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getHotelSentiment = createAsyncThunk(
  "analytics/getHotelSentiment",
  async (hotelId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        `/analytics/admin/sentiment/${hotelId}`,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getAdminReservationsReport = createAsyncThunk(
  "analytics/getAdminReservationsReport",
  async (params, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        `/analytics/admin/reports/reservations${buildQuery(params)}`,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getAuthRecordsReport = createAsyncThunk(
  "analytics/getAuthRecordsReport",
  async (params, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        `/analytics/admin/reports/authRecords${buildQuery(params)}`,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

const initialState = {
  kpis: null,
  range: null,
  charts: null,
  reservationsReport: [],
  myHotelPricePredictions: { from: null, to: null, series: [] },
  myHotelSentiment: { distribution: [], total: 0 },
  adminKpis: null,
  adminRange: null,
  adminCharts: null,
  adminReservationsReport: [],
  authRecords: [],
  hotelPricePredictions: { from: null, to: null, series: [] },
  hotelSentiment: { distribution: [], total: 0 },
  loadings: {},
  error: null,
  message: null,
};

export const analyticsSlice = createSlice({
  name: "analytics",
  initialState,
  reducers: {
    clearAnalyticsMessage: (state) => {
      state.message = null;
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getDashboardKpis.fulfilled, (state, action) => {
        state.kpis = action.payload.kpis;
        state.range = action.payload.range;
      })
      .addCase(getDashboardCharts.fulfilled, (state, action) => {
        state.charts = action.payload.charts;
      })
      .addCase(getReservationsReport.fulfilled, (state, action) => {
        state.reservationsReport = action.payload.logs;
      })
      .addCase(getMyHotelPricePredictions.fulfilled, (state, action) => {
        state.myHotelPricePredictions = {
          from: action.payload.from,
          to: action.payload.to,
          series: action.payload.series,
        };
      })
      .addCase(getMyHotelSentiment.fulfilled, (state, action) => {
        state.myHotelSentiment = {
          distribution: action.payload.distribution,
          total: action.payload.total,
        };
      })
      .addCase(getAdminKpis.fulfilled, (state, action) => {
        state.adminKpis = action.payload.kpis;
        state.adminRange = action.payload.range;
      })
      .addCase(getAdminCharts.fulfilled, (state, action) => {
        state.adminCharts = action.payload.charts;
      })
      .addCase(getHotelPricePredictions.fulfilled, (state, action) => {
        state.hotelPricePredictions = {
          from: action.payload.from,
          to: action.payload.to,
          series: action.payload.series,
        };
      })
      .addCase(getHotelSentiment.fulfilled, (state, action) => {
        state.hotelSentiment = {
          distribution: action.payload.distribution,
          total: action.payload.total,
        };
      })
      .addCase(getAdminReservationsReport.fulfilled, (state, action) => {
        state.adminReservationsReport = action.payload.logs;
      })
      .addCase(getAuthRecordsReport.fulfilled, (state, action) => {
        state.authRecords = action.payload.logs;
      })
      .addMatcher(
        (action) => action.type.endsWith("/pending"),
        (state, action) => {
          const prefix = action.type.replace("/pending", "");
          state.loadings[prefix] = true;
          state.error = null;
        },
      )
      .addMatcher(
        (action) =>
          action.type.endsWith("/fulfilled") ||
          action.type.endsWith("/rejected"),
        (state, action) => {
          const prefix = action.type
            .replace("/fulfilled", "")
            .replace("/rejected", "");
          state.loadings[prefix] = false;
          if (action.type.endsWith("/rejected")) {
            state.error =
              typeof action.payload === "string"
                ? action.payload
                : action.payload?.message || "Something went wrong";
          }
        },
      );
  },
});

export const { clearAnalyticsMessage } = analyticsSlice.actions;

export const selectKpis = (state) => state.analytics.kpis;
export const selectAnalyticsRange = (state) => state.analytics.range;
export const selectCharts = (state) => state.analytics.charts;
export const selectReservationsReport = (state) =>
  state.analytics.reservationsReport;
export const selectMyHotelPricePredictions = (state) =>
  state.analytics.myHotelPricePredictions;
export const selectMyHotelSentiment = (state) =>
  state.analytics.myHotelSentiment;
export const selectAdminKpis = (state) => state.analytics.adminKpis;
export const selectAdminRange = (state) => state.analytics.adminRange;
export const selectAdminCharts = (state) => state.analytics.adminCharts;
export const selectAdminReservationsReport = (state) =>
  state.analytics.adminReservationsReport;
export const selectAuthRecords = (state) => state.analytics.authRecords;
export const selectHotelPricePredictions = (state) =>
  state.analytics.hotelPricePredictions;
export const selectHotelSentiment = (state) => state.analytics.hotelSentiment;
export const selectAnalyticsError = (state) => state.analytics.error;
export const selectAnalyticsLoading = (action) => (state) =>
  Boolean(state.analytics.loadings[action]);

export default analyticsSlice.reducer;
