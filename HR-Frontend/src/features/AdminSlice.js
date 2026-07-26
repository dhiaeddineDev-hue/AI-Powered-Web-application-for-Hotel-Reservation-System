import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "@/app/axios";
import { extractError, isFieldError } from "@/utils/extractError";

export const updateAdmin = createAsyncThunk(
  "admin/updateAdmin",
  async ({ userId, formData }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.put(`/admin/${userId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

const initialState = {
  profile: null,
  loadings: {},
  error: null,
  fieldErrors: {},
  message: null,
};

export const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearAdminError: (state) => {
      state.error = null;
    },
    clearAdminFieldErrors: (state) => {
      state.fieldErrors = {};
    },
    clearAdminMessage: (state) => {
      state.message = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(updateAdmin.fulfilled, (state, action) => {
        state.profile = action.payload.admin;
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
          action.type.startsWith("admin/") && action.type.endsWith("/rejected"),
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

export const { clearAdminError, clearAdminFieldErrors, clearAdminMessage } =
  adminSlice.actions;

export const selectAdminProfile = (state) => state.admin.profile;
export const selectAdminError = (state) => state.admin.error;
export const selectAdminFieldErrors = (state) => state.admin.fieldErrors;
export const selectAdminMessage = (state) => state.admin.message;
export const selectAdminLoading = (action) => (state) =>
  Boolean(state.admin.loadings[action]);

export default adminSlice.reducer;
