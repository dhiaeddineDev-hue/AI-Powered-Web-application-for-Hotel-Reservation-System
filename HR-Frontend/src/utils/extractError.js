export const extractError = (error) => {
  const status = error.response?.status || 0;
  const data = error.response?.data || {};
  return {
    status,
    field: data.field || null,
    message: data.message || "Server error occurred",
  };
};

export const isFieldError = (payload) =>
  payload?.status === 400 && Boolean(payload.field);