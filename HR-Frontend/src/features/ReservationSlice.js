import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "@/app/axios";
import { extractError, isFieldError } from "@/utils/extractError";

export const getHotelReservations = createAsyncThunk(
  "reservations/getHotelReservations",
  async ({ hotelId, status }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(`/reservations/hotels/${hotelId}`, {
        params: status ? { status } : {},
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);
export const getAllReservations = createAsyncThunk(
  "reservations/getAllReservations",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/reservations");
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getMyReservations = createAsyncThunk(
  "reservations/getMyReservations",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/reservations/me");
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getReservation = createAsyncThunk(
  "reservations/getReservation",
  async (reservId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(`/reservations/${reservId}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const createReservation = createAsyncThunk(
  "reservations/createReservation",
  async (reservationData, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post("/reservations", reservationData);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const updateReservation = createAsyncThunk(
  "reservations/updateReservation",
  async ({ reservId, reservationData }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.put(
        `/reservations/${reservId}`,
        reservationData,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const checkInReservation = createAsyncThunk(
  "reservations/checkInReservation",
  async (reservId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.patch(`/reservations/${reservId}/checkIn`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const checkOutReservation = createAsyncThunk(
  "reservations/checkOutReservation",
  async (reservId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.patch(`/reservations/${reservId}/checkOut`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const markNoShow = createAsyncThunk(
  "reservations/markNoShow",
  async (reservId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.patch(`/reservations/${reservId}/noShow`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const cancelReservation = createAsyncThunk(
  "reservations/cancelReservation",
  async (reservId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.patch(`/reservations/${reservId}/cancel`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

const initialState = {
  myReservations: [],
  hotelReservations: [],
  allReservations: [],
  selectedReservation: null,
  lastCreated: null,
  loadings: {},
  error: null,
  fieldErrors: {},
  message: null,
};

const replaceInList = (list, updated) => {
  const index = list.findIndex((r) => r._id === updated._id);
  if (index !== -1) list[index] = { ...list[index], ...updated };
};

export const reservationSlice = createSlice({
  name: "reservations",
  initialState,
  reducers: {
    clearReservationError: (state) => {
      state.error = null;
    },
    clearReservationFieldErrors: (state) => {
      state.fieldErrors = {};
    },
    clearReservationMessage: (state) => {
      state.message = null;
    },
    clearSelectedReservation: (state) => {
      state.selectedReservation = null;
    },
    clearLastCreated: (state) => {
      state.lastCreated = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getHotelReservations.fulfilled, (state, action) => {
        state.hotelReservations = action.payload.reservations;
      })
      .addCase(getAllReservations.fulfilled, (state, action) => {
        state.allReservations = action.payload.reservations;
      })
      .addCase(getMyReservations.fulfilled, (state, action) => {
        state.myReservations = action.payload.reservations;
      })
      .addCase(getReservation.fulfilled, (state, action) => {
        state.selectedReservation = action.payload.reservation;
      })
      .addCase(createReservation.fulfilled, (state, action) => {
        state.lastCreated = action.payload.reservation;
        state.myReservations.unshift(action.payload.reservation);
      })
      .addCase(updateReservation.fulfilled, (state, action) => {
        const updated = action.payload.reservation;
        replaceInList(state.myReservations, updated);
        if (state.selectedReservation?._id === updated._id)
          state.selectedReservation = updated;
        state.message = action.payload.message;
      })
      .addCase(checkInReservation.fulfilled, (state, action) => {
        const updated = action.payload.reservation;
        replaceInList(state.hotelReservations, updated);
        if (state.selectedReservation?._id === updated._id)
          state.selectedReservation = updated;
        state.message = action.payload.message;
      })
      .addCase(checkOutReservation.fulfilled, (state, action) => {
        const updated = action.payload.reservation;
        replaceInList(state.hotelReservations, updated);
        if (state.selectedReservation?._id === updated._id)
          state.selectedReservation = updated;
        state.message = action.payload.message;
      })
      .addCase(markNoShow.fulfilled, (state, action) => {
        const updated = action.payload.reservation;
        replaceInList(state.hotelReservations, updated);
        if (state.selectedReservation?._id === updated._id)
          state.selectedReservation = updated;
        state.message = action.payload.message;
      })
      .addCase(cancelReservation.fulfilled, (state, action) => {
        const updated = action.payload.reservation;
        replaceInList(state.myReservations, updated);
        replaceInList(state.hotelReservations, updated);
        if (state.selectedReservation?._id === updated._id)
          state.selectedReservation = updated;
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
          action.type.startsWith("reservations/") &&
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
  clearReservationError,
  clearReservationMessage,
  clearSelectedReservation,
  clearLastCreated,
  clearReservationFieldErrors,
} = reservationSlice.actions;

export const selectMyReservations = (state) =>
  state.reservations.myReservations;
export const selectHotelReservations = (state) =>
  state.reservations.hotelReservations;
export const selectAllReservations = (state) =>
  state.reservations.allReservations;
export const selectSelectedReservation = (state) =>
  state.reservations.selectedReservation;
export const selectLastCreated = (state) => state.reservations.lastCreated;
export const selectReservationError = (state) => state.reservations.error;
export const selectReservationFieldErrors = (state) =>
  state.reservations.fieldErrors;
export const selectReservationMessage = (state) => state.reservations.message;
export const selectReservationLoading = (action) => (state) =>
  Boolean(state.reservations.loadings[action]);

export default reservationSlice.reducer;
