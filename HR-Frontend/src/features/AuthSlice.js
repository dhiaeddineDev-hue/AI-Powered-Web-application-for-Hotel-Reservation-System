import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "@/app/axios";
import { extractError, isFieldError } from "@/utils/extractError";

export const signUp = createAsyncThunk(
  "auth/signUp",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post("/auth/signUp", payload, {
        skipAuthRefresh: true,
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post("/auth/login", credentials, {
        skipAuthRefresh: true,
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const enterAccessCode = createAsyncThunk(
  "auth/enterAccessCode",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post("/auth/accessCode", payload, {
        skipAuthRefresh: true,
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const fetchMe = createAsyncThunk(
  "auth/fetchMe",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/auth/me", { skipAuthRefresh: true });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post("/auth/forgotPassword", payload, {
        skipAuthRefresh: true,
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ resetToken, password }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(
        `/auth/resetPassword/${resetToken}`,
        { password },
        { skipAuthRefresh: true },
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post("/auth/logout");
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const checkPassword = createAsyncThunk(
  "auth/checkPassword",
  async ({ userId, password }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(`/auth/checkPassword/${userId}`, {
        password,
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

const initialState = {
  user: null,
  isAuthenticated: false,
  isBootstrapping: true,
  pendingTwoStep: false,
  pendingType: null,
  loadings: {},
  error: null,
  fieldErrors: {},
  message: null,
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    clearAuthFieldErrors: (state) => {
      state.fieldErrors = {};
    },
    clearAuthMessage: (state) => {
      state.message = null;
    },
    resetTwoStep: (state) => {
      state.pendingTwoStep = false;
      state.pendingType = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(signUp.fulfilled, (state, action) => {
        state.user = action.payload.data;
        state.isAuthenticated = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        if (action.payload.type && !action.payload.data) {
          state.pendingTwoStep = true;
          state.pendingType = action.payload.type;
        } else {
          state.user = action.payload.data;
          state.isAuthenticated = true;
        }
      })
      .addCase(enterAccessCode.fulfilled, (state, action) => {
        state.user = action.payload.data;
        state.isAuthenticated = true;
        state.pendingTwoStep = false;
        state.pendingType = null;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload.data;
        state.isAuthenticated = true;
        state.isBootstrapping = false;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isBootstrapping = false;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.message = action.payload.message;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.message = action.payload.message;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.pendingTwoStep = false;
        state.pendingType = null;
        state.message = "Logged out successfully";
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
          action.type.startsWith("auth/") &&
          action.type.endsWith("/rejected") &&
          action.type !== "auth/fetchMe/rejected" &&
          action.type !== "auth/logout/rejected",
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
  clearAuthError,
  clearAuthMessage,
  clearAuthFieldErrors,
  resetTwoStep,
} = authSlice.actions;

export const selectAuthUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsBootstrapping = (state) => state.auth.isBootstrapping;
export const selectAuthError = (state) => state.auth.error;
export const selectAuthFieldErrors = (state) => state.auth.fieldErrors;
export const selectAuthMessage = (state) => state.auth.message;
export const selectPendingTwoStep = (state) => state.auth.pendingTwoStep;
export const selectPendingType = (state) => state.auth.pendingType;
export const selectAuthLoading = (action) => (state) =>
  Boolean(state.auth.loadings[action]);

export default authSlice.reducer;
