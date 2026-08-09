const axios = require("axios");

const axiosAPIs = axios.create();

axiosAPIs.interceptors.request.use((config) => {
  if (!config.baseURL) {
    const base = process.env.AI_BACKEND;
    if (!base) {
      throw new Error(
        "AI_BACKEND env var is not set; cannot reach the AI backend",
      );
    }
    config.baseURL = base;
  }
  return config;
});

module.exports = axiosAPIs;
