import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "@/app/axios";
import { extractError, isFieldError } from "@/utils/extractError";

export const getAllOwners = createAsyncThunk(
  "owners/getAllOwners",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/owners");
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getOwner = createAsyncThunk(
  "owners/getOwner",
  async (userId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(`/owners/${userId}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const createOwner = createAsyncThunk(
  "owners/createOwner",
  async (ownerPayload, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post("/owners", ownerPayload);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const updateOwner = createAsyncThunk(
  "owners/updateOwner",
  async ({ userId, formData }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.put(`/owners/${userId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const deleteOwner = createAsyncThunk(
  "owners/deleteOwner",
  async (userId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.delete(`/owners/${userId}`);
      return { ...res.data, userId };
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

const initialState = {
  owners: [],
  selectedOwner: null,
  loadings: {},
  error: null,
  fieldErrors: {},
  message: null,
};

export const ownerSlice = createSlice({
  name: "owners",
  initialState,
  reducers: {
    clearOwnerError: (state) => {
      state.error = null;
    },
    clearOwnerFieldErrors: (state) => {
      state.fieldErrors = {};
    },
    clearOwnerMessage: (state) => {
      state.message = null;
    },
    clearSelectedOwner: (state) => {
      state.selectedOwner = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getAllOwners.fulfilled, (state, action) => {
        state.owners = action.payload.owners;
      })
      .addCase(getOwner.fulfilled, (state, action) => {
        state.selectedOwner = action.payload.owner;
      })
      .addCase(createOwner.fulfilled, (state, action) => {
        state.owners.unshift(action.payload.owner);
        state.message = action.payload.message;
      })
      .addCase(updateOwner.fulfilled, (state, action) => {
        state.selectedOwner = action.payload.owner;
        state.message = action.payload.message;
      })
      .addCase(deleteOwner.fulfilled, (state, action) => {
        state.owners = state.owners.filter(
          (o) =>
            o._id !== action.payload.userId &&
            o.user?._id !== action.payload.userId,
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
          action.type.startsWith("owners/") &&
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
  clearOwnerError,
  clearOwnerFieldErrors,
  clearOwnerMessage,
  clearSelectedOwner,
} = ownerSlice.actions;

export const selectOwners = (state) => state.owners.owners;
export const selectSelectedOwner = (state) => state.owners.selectedOwner;
export const selectOwnerError = (state) => state.owners.error;
export const selectOwnerFieldErrors = (state) => state.owners.fieldErrors;
export const selectOwnerMessage = (state) => state.owners.message;
export const selectOwnerLoading = (action) => (state) =>
  Boolean(state.owners.loadings[action]);

export default ownerSlice.reducer;
