import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "@/app/axios";
import { extractError, isFieldError } from "@/utils/extractError";

export const getHotelRoomTypes = createAsyncThunk(
  "roomTypes/getHotelRoomTypes",
  async (hotelId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(`/roomTypes/hotels/${hotelId}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getAvailableRoomTypes = createAsyncThunk(
  "roomTypes/getAvailableRoomTypes",
  async ({ hotelId, params }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        `/roomTypes/hotels/${hotelId}/available`,
        { params },
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getRoomType = createAsyncThunk(
  "roomTypes/getRoomType",
  async ({ roomTypeId, hotelId }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        `/roomTypes/${roomTypeId}/hotels/${hotelId}`,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const createRoomType = createAsyncThunk(
  "roomTypes/createRoomType",
  async ({ hotelId, roomTypeData }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(
        `/roomTypes/hotels/${hotelId}`,
        roomTypeData,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const updateRoomType = createAsyncThunk(
  "roomTypes/updateRoomType",
  async ({ roomTypeId, hotelId, roomTypeData }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.put(
        `/roomTypes/${roomTypeId}/hotels/${hotelId}`,
        roomTypeData,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const deleteRoomType = createAsyncThunk(
  "roomTypes/deleteRoomType",
  async ({ roomTypeId, hotelId }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.delete(
        `/roomTypes/${roomTypeId}/hotels/${hotelId}`,
      );
      return { ...res.data, roomTypeId };
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

const initialState = {
  roomTypes: [],
  availableRoomTypes: [],
  availabilityHotelName: null,
  hasCheckedAvailability: false,
  selectedRoomType: null,
  loadings: {},
  error: null,
  fieldErrors: {},
  message: null,
};

export const roomTypeSlice = createSlice({
  name: "roomTypes",
  initialState,
  reducers: {
    clearRoomTypeError: (state) => {
      state.error = null;
    },
    clearRoomTypeFieldErrors: (state) => {
      state.fieldErrors = {};
    },
    clearRoomTypeMessage: (state) => {
      state.message = null;
    },
    clearSelectedRoomType: (state) => {
      state.selectedRoomType = null;
    },
    clearAvailableRoomTypes: (state) => {
      state.availableRoomTypes = [];
      state.availabilityHotelName = null;
      state.hasCheckedAvailability = false;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getHotelRoomTypes.fulfilled, (state, action) => {
        state.roomTypes = action.payload.roomTypes;
      })
      .addCase(getAvailableRoomTypes.fulfilled, (state, action) => {
        state.availableRoomTypes = action.payload.roomTypes;
        state.availabilityHotelName = action.payload.hotel;
        state.hasCheckedAvailability = true;
      })
      .addCase(getRoomType.fulfilled, (state, action) => {
        state.selectedRoomType = action.payload.roomType;
      })
      .addCase(createRoomType.fulfilled, (state, action) => {
        state.roomTypes.push(action.payload.roomType);
        state.message = action.payload.message;
      })
      .addCase(updateRoomType.fulfilled, (state, action) => {
        const updated = action.payload.roomType;
        const index = state.roomTypes.findIndex((rt) => rt._id === updated._id);
        if (index !== -1) state.roomTypes[index] = updated;
        if (state.selectedRoomType?._id === updated._id)
          state.selectedRoomType = updated;
        state.message = action.payload.message;
      })
      .addCase(deleteRoomType.fulfilled, (state, action) => {
        state.roomTypes = state.roomTypes.filter(
          (rt) => rt._id !== action.payload.roomTypeId,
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
          action.type.startsWith("roomTypes/") &&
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
  clearRoomTypeError,
  clearRoomTypeMessage,
  clearSelectedRoomType,
  clearAvailableRoomTypes,
  clearRoomTypeFieldErrors,
} = roomTypeSlice.actions;

export const selectRoomTypes = (state) => state.roomTypes.roomTypes;
export const selectAvailableRoomTypes = (state) =>
  state.roomTypes.availableRoomTypes;
export const selectAvailabilityHotelName = (state) =>
  state.roomTypes.availabilityHotelName;
export const selectHasCheckedAvailability = (state) =>
  state.roomTypes.hasCheckedAvailability;
export const selectSelectedRoomType = (state) =>
  state.roomTypes.selectedRoomType;
export const selectRoomTypeError = (state) => state.roomTypes.error;
export const selectRoomTypeFieldErrors = (state) => state.roomTypes.fieldErrors;
export const selectRoomTypeMessage = (state) => state.roomTypes.message;
export const selectRoomTypeLoading = (action) => (state) =>
  Boolean(state.roomTypes.loadings[action]);

export default roomTypeSlice.reducer;
