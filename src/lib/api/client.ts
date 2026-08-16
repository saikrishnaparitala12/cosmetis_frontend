import axios, { AxiosInstance } from "axios";

/**
 * API base URL.
 * For now we serve mock JSON files from /mock/*.json so the app works
 * end-to-end without a backend. When your real API is ready, set
 * VITE_API_BASE_URL and endpoints in each module (products.ts etc.)
 * to real routes (e.g. /products) instead of /mock/products.json.
 */
const RAW_BASE = import.meta.env.VITE_API_BASE_URL || "";
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, "");

let client: AxiosInstance | null = null;

export function getApiClient(): AxiosInstance {
  if (!client) {
    client = axios.create({
      baseURL: API_BASE_URL || "/",
      headers: { "Content-Type": "application/json" },
    });
  }
  return client;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export function getApiErrorMessage(error: unknown, fallback = "Request failed") {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    return data?.message || error.message || fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

export default getApiClient;