import axios, { type InternalAxiosRequestConfig } from "axios";
import api from "./axios";
import { store } from "../redux/store";
import { setAccessToken, logout } from "../redux/features/authSlice";

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: Promise<string> | null = null;

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config as RetryConfig;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes("/auth/refresh") ||
      originalRequest.url?.includes("/auth/login") ||
      originalRequest.url?.includes("/auth/signup")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(
            "http://localhost:5000/api/auth/refresh",
            {},
            { withCredentials: true },
          )
          .then((response) => {
            const newAccessToken = response.data.accessToken;

            store.dispatch(setAccessToken(newAccessToken));

            return newAccessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      store.dispatch(logout());

      return Promise.reject(refreshError);
    }
  },
);
