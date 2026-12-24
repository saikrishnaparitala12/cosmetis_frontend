import axios, { AxiosInstance } from "axios";
import { API_BASE_URL, getApiBaseUrl } from "./config";

/**
 * Shared API client for the backend configured through VITE_BACKEND_URL.
 */
export { API_BASE_URL };

let client: AxiosInstance | null = null;

export function getApiClient(): AxiosInstance {
  if (!client) {
    client = axios.create({
      baseURL: getApiBaseUrl() || "/",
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
