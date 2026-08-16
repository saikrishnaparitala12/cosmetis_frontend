import axios from "axios";

const ADMIN_BASE = import.meta.env.VITE_API_BASE_URL || "";

const isBrowser = () => typeof window !== "undefined";

export function getAdminToken(): string | null {
  if (!isBrowser()) return null;
  // Try new JWT token first (from AdminAuthContext), fall back to old admin_token
  return localStorage.getItem("adminToken") || localStorage.getItem("admin_token");
}

export function setAdminToken(token: string) {
  localStorage.setItem("adminToken", token);
  localStorage.removeItem("admin_token");
}

export function clearAdminToken() {
  localStorage.removeItem("adminToken");
  localStorage.removeItem("admin_token");
  localStorage.removeItem("adminUser");
}

export function getAdminClient() {
  const token = getAdminToken();
  return axios.create({
    baseURL: ADMIN_BASE || "/",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

// Login with admin secret — matches the worker backend POST /admin/login
export async function adminLogin(secret: string): Promise<string> {
  const { data } = await axios.post(`${ADMIN_BASE}/admin/login`, { secret });
  return (data.data?.token || data.token) as string;
}