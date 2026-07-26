import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "@/app/axios";
import { extractError, isFieldError } from "@/utils/extractError";

export const getPredictionsByDate = createAsyncThunk(
  "pricePredictions/getPredictionsByDate",
  async ({ hotelId, checkInDate }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(`/pricePredictions/hotels/${hotelId}`, {
        params: { checkInDate },
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const acceptPricePrediction = createAsyncThunk(
  "pricePredictions/acceptPricePrediction",
  async (predictionId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.patch(
        `/pricePredictions/${predictionId}/accept`,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const rejectPricePrediction = createAsyncThunk(
  "pricePredictions/rejectPricePrediction",
  async (predictionId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.patch(
        `/pricePredictions/${predictionId}/reject`,
      );
      return { ...res.data, predictionId };
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const triggerPricePrediction = createAsyncThunk(
  "pricePredictions/triggerPricePrediction",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post("/pricePredictions/run");
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

const initialState = {
  predictions: [],
  loadings: {},
  error: null,
  fieldErrors: {},
  message: null,
};

export const pricePredictionSlice = createSlice({
  name: "pricePredictions",
  initialState,
  reducers: {
    clearPredictionError: (state) => {
      state.error = null;
    },
    clearPredictionFieldErrors: (state) => {
      state.fieldErrors = {};
    },
    clearPredictionMessage: (state) => {
      state.message = null;
    },
    clearPredictions: (state) => {
      state.predictions = [];
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getPredictionsByDate.fulfilled, (state, action) => {
        state.predictions = action.payload;
      })
      .addCase(acceptPricePrediction.fulfilled, (state, action) => {
        const updatedRoomTypeId = action.payload.roomType?._id;
        state.predictions = state.predictions.filter(
          (p) => p.roomType?._id !== updatedRoomTypeId,
        );
        state.message = action.payload.message;
      })
      .addCase(rejectPricePrediction.fulfilled, (state, action) => {
        state.predictions = state.predictions.filter(
          (p) => p._id !== action.payload.predictionId,
        );
        state.message = action.payload.message;
      })
      .addCase(triggerPricePrediction.fulfilled, (state, action) => {
        state.message = action.payload.message;
      })
      .addMatcher(
        (action) => action.type.endsWith("/pending"),
        (state, action) => {
          const prefix = action.type.replace("/pending", "");
          state.loadings[prefix] = true;
          state.error = null;
          state.fieldErrors = {};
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
        },
      )
      .addMatcher(
        (action) =>
          action.type.startsWith("pricePredictions/") &&
          action.type.endsWith("/rejected"),
        (state, action) => {
          if (isFieldError(action.payload)) {
            state.fieldErrors[action.payload.field] = action.payload.message;
          } else {
            state.error = action.payload?.message || "Server error occurred";
          }
        },
      );
  },
});

export const {
  clearPredictionError,
  clearPredictionFieldErrors,
  clearPredictionMessage,
  clearPredictions,
} = pricePredictionSlice.actions;

export const selectPredictions = (state) => state.pricePredictions.predictions;
export const selectPredictionError = (state) => state.pricePredictions.error;
export const selectPredictionFieldErrors = (state) =>
  state.pricePredictions.fieldErrors;
export const selectPredictionMessage = (state) =>
  state.pricePredictions.message;
export const selectPredictionLoading = (action) => (state) =>
  Boolean(state.pricePredictions.loadings[action]);

export default pricePredictionSlice.reducer;
