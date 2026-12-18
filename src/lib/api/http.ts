"use client";

import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { env } from "@/lib/env";
import { clearAccessToken, getAccessToken } from "./token";

/** Normalised API error: the server envelope `{ success:false, message, errorCode, errors? }`. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fieldErrors: { path: string; message: string }[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ServerErrorBody = { message?: string; errorCode?: string; errors?: { path: string; message: string }[] };

/** The one HTTP client for the Express API. Components use features/<x>/api.ts, never axios directly. */
export const http = axios.create({ baseURL: `${env.API_URL}/api`, timeout: 20_000 });

http.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

http.interceptors.response.use(
  (res) => res,
  async (error: AxiosError<ServerErrorBody>) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;

    // Expired token: refresh once and retry.
    if (error.response?.status === 401 && original && !original._retried) {
      original._retried = true;
      clearAccessToken();
      const token = await getAccessToken();
      if (token) {
        original.headers.set("Authorization", `Bearer ${token}`);
        return http(original);
      }
    }

    if (!error.response) {
      return Promise.reject(new ApiError(0, "NETWORK_ERROR", "Can't reach KrishiHaat right now. Check your connection."));
    }
    const { status, data } = error.response;
    return Promise.reject(
      new ApiError(status, data?.errorCode ?? "ERROR", data?.message ?? "Something went wrong", data?.errors ?? []),
    );
  },
);

/** Unwraps `{ data, meta }` from the success envelope. */
export async function apiGet<T, M = undefined>(url: string, params?: Record<string, unknown>) {
  const res = await http.get<{ data: T; meta?: M }>(url, { params });
  return { data: res.data.data, meta: res.data.meta as M };
}
