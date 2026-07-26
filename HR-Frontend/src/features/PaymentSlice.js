import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "@/app/axios";
import { extractError, isFieldError } from "@/utils/extractError";

export const getPaymentByReservation = createAsyncThunk(
  "payments/getPaymentByReservation",
  async (reservId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(`/payments/reservations/${reservId}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const getMyPayments = createAsyncThunk(
  "payments/getMyPayments",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/payments/me");
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const createPayment = createAsyncThunk(
  "payments/createPayment",
  async ({ reservId, method }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(`/payments/reservations/${reservId}`, {
        method,
      });
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const confirmPayment = createAsyncThunk(
  "payments/confirmPayment",
  async (paymentId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.patch(`/payments/${paymentId}/confirm`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const markPaidAtProperty = createAsyncThunk(
  "payments/markPaidAtProperty",
  async (paymentId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.patch(`/payments/${paymentId}/markPaid`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

export const refundPayment = createAsyncThunk(
  "payments/refundPayment",
  async (paymentId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.patch(`/payments/${paymentId}/refund`);
      return res.data;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  },
);

const initialState = {
  myPayments: [],
  selectedPayment: null,
  loadings: {},
  error: null,
  fieldErrors: {},
  message: null,
};

const replaceInList = (list, updated) => {
  const index = list.findIndex((p) => p._id === updated._id);
  if (index !== -1) list[index] = { ...list[index], ...updated };
};

export const paymentSlice = createSlice({
  name: "payments",
  initialState,
  reducers: {
    clearPaymentError: (state) => {
      state.error = null;
    },
    clearPaymentFieldErrors: (state) => {
      state.fieldErrors = {};
    },
    clearPaymentMessage: (state) => {
      state.message = null;
    },
    clearSelectedPayment: (state) => {
      state.selectedPayment = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getPaymentByReservation.fulfilled, (state, action) => {
        state.selectedPayment = action.payload.payment;
      })
      .addCase(getMyPayments.fulfilled, (state, action) => {
        state.myPayments = action.payload.payments;
      })
      .addCase(createPayment.fulfilled, (state, action) => {
        state.selectedPayment = action.payload.payment;
        state.myPayments.unshift(action.payload.payment);
      })
      .addCase(confirmPayment.fulfilled, (state, action) => {
        if (state.selectedPayment?._id === action.payload.payment?._id)
          state.selectedPayment = action.payload.payment;
        state.message = action.payload.message;
      })
      .addCase(markPaidAtProperty.fulfilled, (state, action) => {
        replaceInList(state.myPayments, action.payload.payment);
        if (state.selectedPayment?._id === action.payload.payment._id)
          state.selectedPayment = action.payload.payment;
        state.message = action.payload.message;
      })
      .addCase(refundPayment.fulfilled, (state, action) => {
        replaceInList(state.myPayments, action.payload.payment);
        if (state.selectedPayment?._id === action.payload.payment._id)
          state.selectedPayment = action.payload.payment;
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
          action.type.startsWith("payments/") &&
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
  clearPaymentError,
  clearPaymentMessage,
  clearPaymentFieldErrors,
  clearSelectedPayment,
} = paymentSlice.actions;

export const selectMyPayments = (state) => state.payments.myPayments;
export const selectSelectedPayment = (state) => state.payments.selectedPayment;
export const selectPaymentError = (state) => state.payments.error;
export const selectPaymentFieldErrors = (state) => state.payments.fieldErrors;
export const selectPaymentMessage = (state) => state.payments.message;
export const selectPaymentLoading = (action) => (state) =>
  Boolean(state.payments.loadings[action]);

export default paymentSlice.reducer;
