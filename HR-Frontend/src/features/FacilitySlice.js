import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "@/app/axios";
import { extractError, isFieldError } from "@/utils/extractError";

export const getAllFacilities = createAsyncThunk(
  "facilities/getAllFacilities",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/facilities");
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const createFacility = createAsyncThunk(
  "facilities/createFacility",
  async (facilityData, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post("/facilities", facilityData);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const updateFacility = createAsyncThunk(
  "facilities/updateFacility",
  async ({ facilityId, facilityData }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.put(
        `/facilities/${facilityId}`,
        facilityData,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const deleteFacility = createAsyncThunk(
  "facilities/deleteFacility",
  async (facilityId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.delete(`/facilities/${facilityId}`);
      return { ...res.data, facilityId };
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

const initialState = {
  facilities: [],
  loadings: {},
  error: null,
  fieldErrors: {},
  message: null,
};

export const facilitySlice = createSlice({
  name: "facilities",
  initialState,
  reducers: {
    clearFacilityError: (state) => {
      state.error = null;
    },
    clearFacilityFieldErrors: (state) => {
      state.fieldErrors = {};
    },
    clearFacilityMessage: (state) => {
      state.message = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getAllFacilities.fulfilled, (state, action) => {
        state.facilities = action.payload.facilities;
      })
      .addCase(createFacility.fulfilled, (state, action) => {
        state.facilities.push(action.payload.facility);
        state.message = action.payload.message;
      })
      .addCase(updateFacility.fulfilled, (state, action) => {
        const updated = action.payload.facility;
        const index = state.facilities.findIndex((f) => f._id === updated._id);
        if (index !== -1) state.facilities[index] = updated;
        state.message = action.payload.message;
      })
      .addCase(deleteFacility.fulfilled, (state, action) => {
        state.facilities = state.facilities.filter(
          (f) => f._id !== action.payload.facilityId,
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
          action.type.startsWith("facilities/") &&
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
  clearFacilityError,
  clearFacilityFieldErrors,
  clearFacilityMessage,
} = facilitySlice.actions;

export const selectFacilities = (state) => state.facilities.facilities;
export const selectFacilityError = (state) => state.facilities.error;
export const selectFacilityFieldErrors = (state) =>
  state.facilities.fieldErrors;
export const selectFacilityMessage = (state) => state.facilities.message;
export const selectFacilityLoading = (action) => (state) =>
  Boolean(state.facilities.loadings[action]);

export default facilitySlice.reducer;
