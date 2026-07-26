import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "@/app/axios";
import { extractError, isFieldError } from "@/utils/extractError";

export const getMyFavorites = createAsyncThunk(
  "favorites/getMyFavorites",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/favorites/me");
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const addFavorite = createAsyncThunk(
  "favorites/addFavorite",
  async (hotelId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(`/favorites/hotels/${hotelId}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const deleteFavorite = createAsyncThunk(
  "favorites/deleteFavorite",
  async (hotelId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.delete(`/favorites/hotels/${hotelId}`);
      return { ...res.data, hotelId };
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

const initialState = {
  favorites: [],
  loadings: {},
  error: null,
  fieldErrors: {},
  message: null,
};

export const favoriteSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {
    clearFavoriteError: (state) => {
      state.error = null;
    },
    clearFavoriteFieldErrors: (state) => {
      state.fieldErrors = {};
    },
    clearFavoriteMessage: (state) => {
      state.message = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getMyFavorites.fulfilled, (state, action) => {
        state.favorites = action.payload.favorites;
      })
      .addCase(addFavorite.fulfilled, (state, action) => {
        state.favorites.unshift(action.payload.favorite);
        state.message = action.payload.message;
      })
      .addCase(deleteFavorite.fulfilled, (state, action) => {
        state.favorites = state.favorites.filter(
          (f) => f.hotel?._id !== action.payload.hotelId,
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
          action.type.startsWith("favorites/") &&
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
  clearFavoriteError,
  clearFavoriteFieldErrors,
  clearFavoriteMessage,
} = favoriteSlice.actions;

export const selectFavorites = (state) => state.favorites.favorites;
export const selectFavoriteError = (state) => state.favorites.error;
export const selectFavoriteFieldErrors = (state) => state.favorites.fieldErrors;
export const selectFavoriteMessage = (state) => state.favorites.message;
export const selectFavoriteLoading = (action) => (state) =>
  Boolean(state.favorites.loadings[action]);

export default favoriteSlice.reducer;
