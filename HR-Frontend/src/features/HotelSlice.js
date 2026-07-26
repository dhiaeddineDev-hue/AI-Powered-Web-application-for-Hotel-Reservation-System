import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "@/app/axios";
import { extractError, isFieldError } from "@/utils/extractError";

export const getAllHotels = createAsyncThunk(
  "hotels/getAllHotels",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/hotels");
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const searchHotels = createAsyncThunk(
  "hotels/searchHotels",
  async (params, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/hotels/search", { params });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getHotel = createAsyncThunk(
  "hotels/getHotel",
  async (hotelId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(`/hotels/${hotelId}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getMyHotel = createAsyncThunk(
  "hotels/getMyHotel",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/hotels/me");
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const createHotel = createAsyncThunk(
  "hotels/createHotel",
  async (formData, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post("/hotels", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const updateMyHotel = createAsyncThunk(
  "hotels/updateMyHotel",
  async (formData, { rejectWithValue }) => {
    try {
      const res = await axiosClient.put("/hotels/me", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const deleteHotel = createAsyncThunk(
  "hotels/deleteHotel",
  async (hotelId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.delete(`/hotels/${hotelId}`);
      return { ...res.data, hotelId };
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

const initialState = {
  hotels: [],
  searchResults: [],
  searchCount: 0,
  hasSearched: false,
  searchCriteria: null,
  selectedHotel: null,
  myHotel: null,
  loadings: {},
  error: null,
  fieldErrors: {},
  message: null,
};

export const hotelSlice = createSlice({
  name: "hotels",
  initialState,
  reducers: {
    setSearchCriteria: (state, action) => {
      state.searchCriteria = action.payload;
    },
    clearHotelError: (state) => {
      state.error = null;
    },
    clearHotelFieldErrors: (state) => {
      state.fieldErrors = {};
    },
    clearHotelMessage: (state) => {
      state.message = null;
    },
    clearSelectedHotel: (state) => {
      state.selectedHotel = null;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchCount = 0;
      state.hasSearched = false;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getAllHotels.fulfilled, (state, action) => {
        state.hotels = action.payload.hotels;
      })
      .addCase(searchHotels.fulfilled, (state, action) => {
        state.searchResults = action.payload.hotels;
        state.searchCount = action.payload.count;
        state.hasSearched = true;
      })
      .addCase(getHotel.fulfilled, (state, action) => {
        state.selectedHotel = action.payload.hotel;
      })
      .addCase(getMyHotel.fulfilled, (state, action) => {
        state.myHotel = action.payload.hotel;
      })
      .addCase(createHotel.fulfilled, (state, action) => {
        state.hotels.push(action.payload.hotel);
        state.message = action.payload.message;
      })
      .addCase(updateMyHotel.fulfilled, (state, action) => {
        state.myHotel = action.payload.hotel;
        state.message = action.payload.message;
      })
      .addCase(deleteHotel.fulfilled, (state, action) => {
        state.hotels = state.hotels.filter(
          (h) => h._id !== action.payload.hotelId,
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
          action.type.startsWith("hotels/") &&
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
  setSearchCriteria,
  clearHotelError,
  clearHotelMessage,
  clearSelectedHotel,
  clearSearchResults,
  clearHotelFieldErrors,
} = hotelSlice.actions;

export const selectAllHotels = (state) => state.hotels.hotels;
export const selectSearchResults = (state) => state.hotels.searchResults;
export const selectSearchCriteria = (state) => state.hotels.searchCriteria;
export const selectSearchCount = (state) => state.hotels.searchCount;
export const selectHasSearched = (state) => state.hotels.hasSearched;
export const selectSelectedHotel = (state) => state.hotels.selectedHotel;
export const selectMyHotel = (state) => state.hotels.myHotel;
export const selectHotelError = (state) => state.hotels.error;
export const selectHotelFieldErrors = (state) => state.hotels.fieldErrors;
export const selectHotelMessage = (state) => state.hotels.message;
export const selectHotelLoading = (action) => (state) =>
  Boolean(state.hotels.loadings[action]);

export default hotelSlice.reducer;
