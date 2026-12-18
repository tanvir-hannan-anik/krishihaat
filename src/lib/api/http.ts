"use client";

import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { env } from "@/lib/env";
import { ApiError, type ServerErrorBody } from "./errors";
import { clearAccessToken, getAccessToken } from "./token";

export { ApiError };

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

type Envelope<T, M> = { data: T; meta?: M; message?: string };
const unwrap = <T, M>(body: Envelope<T, M>) => ({ data: body.data, meta: body.meta as M, message: body.message });

/** Unwraps `{ data, meta }` from the success envelope. Feature api.ts files build on these helpers. */
export async function apiGet<T, M = undefined>(url: string, params?: Record<string, unknown>) {
  return unwrap((await http.get<Envelope<T, M>>(url, { params })).data);
}

export async function apiPost<T, B = unknown>(url: string, body?: B) {
  return unwrap((await http.post<Envelope<T, undefined>>(url, body)).data);
}

export async function apiPatch<T, B = unknown>(url: string, body?: B) {
  return unwrap((await http.patch<Envelope<T, undefined>>(url, body)).data);
}

export async function apiPut<T, B = unknown>(url: string, body?: B) {
  return unwrap((await http.put<Envelope<T, undefined>>(url, body)).data);
}

export async function apiDelete<T = null>(url: string) {
  return unwrap((await http.delete<Envelope<T, undefined>>(url)).data);
}
