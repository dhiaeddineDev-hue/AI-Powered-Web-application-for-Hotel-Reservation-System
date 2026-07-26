import axios from "axios";

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

const REFRESH_URL = "/auth/refresh";
const LOGIN_PATH = "/login";

const NO_REFRESH_PATHS = [
  "/auth/login",
  "/auth/signUp",
  "/auth/accessCode",
  "/auth/forgotPassword",
  "/auth/resetPassword",
  "/auth/me",
  "/auth/refresh",
  "/auth/logout",
];

const shouldSkipRefresh = (config) => {
  if (config?.skipAuthRefresh) return true;
  const url = config?.url || "";
  return NO_REFRESH_PATHS.some((path) => url.startsWith(path));
};

let isRefreshing = false;
let pendingQueue = [];

const resolveQueue = (error) => {
  pendingQueue.forEach((item) => {
    if (error) item.reject(error);
    else item.resolve();
  });
  pendingQueue = [];
};

const redirectToLogin = () => {
  if (window.location.pathname !== LOGIN_PATH) {
    window.location.assign(LOGIN_PATH);
  }
};

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const original = error.config;
    const status = error.response?.status;

    if (status !== 401 || !original || original._retry) {
      return Promise.reject(error);
    }

    if (shouldSkipRefresh(original)) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      })
        .then(() => axiosClient(original))
        .catch((queueError) => Promise.reject(queueError));
    }

    original._retry = true;
    isRefreshing = true;

    return new Promise((resolve, reject) => {
      axiosClient
        .post(REFRESH_URL)
        .then(() => {
          resolveQueue(null);
          resolve(axiosClient(original));
        })
        .catch((refreshError) => {
          resolveQueue(refreshError);
          redirectToLogin();
          reject(refreshError);
        })
        .finally(() => {
          isRefreshing = false;
        });
    });
  },
);

export default axiosClient;
