const RAW_API_BASE_URL =
  import.meta.env.VITE_BACKEND_URL || import.meta.env.VITE_API_BASE_URL || "";

export const API_BASE_URL = RAW_API_BASE_URL.trim().replace(/\/+$/, "");

export function getApiBaseUrl(): string {
  if (!API_BASE_URL && import.meta.env.PROD) {
    throw new Error(
      "Set VITE_BACKEND_URL (or the legacy VITE_API_BASE_URL) in the build environment before building for production.",
    );
  }

  return API_BASE_URL;
}

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
}
