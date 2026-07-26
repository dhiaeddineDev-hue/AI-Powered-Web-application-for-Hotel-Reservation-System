import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "@/app/axios";
import { extractError, isFieldError } from "@/utils/extractError";

export const getHotelReviews = createAsyncThunk(
  "reviews/getHotelReviews",
  async (hotelId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(`/reviews/hotels/${hotelId}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getMyReviews = createAsyncThunk(
  "reviews/getMyReviews",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/reviews/me");
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const createReview = createAsyncThunk(
  "reviews/createReview",
  async ({ hotelId, reservId, reviewData }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(
        `/reviews/hotels/${hotelId}/reservations/${reservId}`,
        reviewData,
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const updateReview = createAsyncThunk(
  "reviews/updateReview",
  async ({ reviewId, reviewData }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.put(`/reviews/${reviewId}`, reviewData);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const deleteReview = createAsyncThunk(
  "reviews/deleteReview",
  async (reviewId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.delete(`/reviews/${reviewId}`);
      return { ...res.data, reviewId };
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

const initialState = {
  hotelReviews: [],
  myReviews: [],
  loadings: {},
  error: null,
  fieldErrors: {},
  message: null,
};

export const reviewSlice = createSlice({
  name: "reviews",
  initialState,
  reducers: {
    clearReviewError: (state) => {
      state.error = null;
    },
    clearReviewFieldErrors: (state) => {
      state.fieldErrors = {};
    },
    clearReviewMessage: (state) => {
      state.message = null;
    },
    clearHotelReviews: (state) => {
      state.hotelReviews = [];
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getHotelReviews.fulfilled, (state, action) => {
        state.hotelReviews = action.payload.reviews;
      })
      .addCase(getMyReviews.fulfilled, (state, action) => {
        state.myReviews = action.payload.reviews;
      })
      .addCase(createReview.fulfilled, (state, action) => {
        state.myReviews.unshift(action.payload.review);
        state.message = action.payload.message;
      })
      .addCase(updateReview.fulfilled, (state, action) => {
        const updated = action.payload.review;
        const inMine = state.myReviews.findIndex((r) => r._id === updated._id);
        if (inMine !== -1)
          state.myReviews[inMine] = {
            ...state.myReviews[inMine],
            ...updated,
          };
        const inHotel = state.hotelReviews.findIndex(
          (r) => r._id === updated._id,
        );
        if (inHotel !== -1)
          state.hotelReviews[inHotel] = {
            ...state.hotelReviews[inHotel],
            ...updated,
          };
        state.message = action.payload.message;
      })
      .addCase(deleteReview.fulfilled, (state, action) => {
        state.myReviews = state.myReviews.filter(
          (r) => r._id !== action.payload.reviewId,
        );
        state.hotelReviews = state.hotelReviews.filter(
          (r) => r._id !== action.payload.reviewId,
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
          action.type.startsWith("reviews/") &&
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
  clearReviewError,
  clearReviewMessage,
  clearReviewFieldErrors,
  clearHotelReviews,
} = reviewSlice.actions;

export const selectHotelReviews = (state) => state.reviews.hotelReviews;
export const selectMyReviews = (state) => state.reviews.myReviews;
export const selectReviewError = (state) => state.reviews.error;
export const selectReviewFieldErrors = (state) => state.reviews.fieldErrors;
export const selectReviewMessage = (state) => state.reviews.message;
export const selectReviewLoading = (action) => (state) =>
  Boolean(state.reviews.loadings[action]);

export default reviewSlice.reducer;
