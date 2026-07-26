import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "@/app/axios";
import { extractError, isFieldError } from "@/utils/extractError";

export const getAllGuests = createAsyncThunk(
  "guests/getAllGuests",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/guests");
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getGuest = createAsyncThunk(
  "guests/getGuest",
  async (userId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(`/guests/${userId}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const updateGuest = createAsyncThunk(
  "guests/updateGuest",
  async ({ userId, formData }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.put(`/guests/${userId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const deleteGuest = createAsyncThunk(
  "guests/deleteGuest",
  async (userId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.delete(`/guests/${userId}`);
      return { ...res.data, userId };
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

const initialState = {
  guests: [],
  selectedGuest: null,
  loadings: {},
  error: null,
  fieldErrors: {},
  message: null,
};

export const guestSlice = createSlice({
  name: "guests",
  initialState,
  reducers: {
    clearGuestError: (state) => {
      state.error = null;
    },
    clearGuestFieldErrors: (state) => {
      state.fieldErrors = {};
    },
    clearGuestMessage: (state) => {
      state.message = null;
    },
    clearSelectedGuest: (state) => {
      state.selectedGuest = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getAllGuests.fulfilled, (state, action) => {
        state.guests = action.payload.guests;
      })
      .addCase(getGuest.fulfilled, (state, action) => {
        state.selectedGuest = action.payload.guest;
      })
      .addCase(updateGuest.fulfilled, (state, action) => {
        state.selectedGuest = action.payload.guest;
        state.message = action.payload.message;
      })
      .addCase(deleteGuest.fulfilled, (state, action) => {
        state.guests = state.guests.filter(
          (g) =>
            g._id !== action.payload.userId &&
            g.user?._id !== action.payload.userId,
        );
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
          action.type.startsWith("guests/") &&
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
  clearGuestError,
  clearGuestFieldErrors,
  clearGuestMessage,
  clearSelectedGuest,
} = guestSlice.actions;

export const selectGuests = (state) => state.guests.guests;
export const selectSelectedGuest = (state) => state.guests.selectedGuest;
export const selectGuestError = (state) => state.guests.error;
export const selectGuestFieldErrors = (state) => state.guests.fieldErrors;
export const selectGuestMessage = (state) => state.guests.message;
export const selectGuestLoading = (action) => (state) =>
  Boolean(state.guests.loadings[action]);

export default guestSlice.reducer;
