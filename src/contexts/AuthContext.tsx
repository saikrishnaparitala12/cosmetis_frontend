import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import axios from "axios";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

export interface User {
  id: string;
  name?: string;
  phone?: string;
  email?: string;
  role?: string;
}

export interface RegisterData {
  name: string;
  phone: string;
  password: string;
  email?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (phone: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);
const SESSION_KEY = "mamaearth_session_v1";

function loadSession(): { user: User; token: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(user: User, token: string) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ user, token }));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]       = useState<User | null>(null);
  const [token, setToken]     = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const session = loadSession();
    if (session) {
      setUser(session.user);
      setToken(session.token);
    }
  }, []);

  const login = async (phone: string, password: string) => {
    setIsLoading(true);
    try {
      const { data } = await axios.post(`${API_BASE}/api/users/login`, { phone, password });
      if (!data.success) throw new Error(data.message || "Login failed");
      const { user: u, token: t } = data.data;
      setUser(u);
      setToken(t);
      saveSession(u, t);
    } catch (err: any) {
      // axios wraps non-2xx as errors — extract the backend message
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Login failed. Please try again.";
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (formData: RegisterData) => {
    setIsLoading(true);
    try {
      const { data } = await axios.post(`${API_BASE}/api/users/register`, {
        name:     formData.name,
        phone:    formData.phone,
        password: formData.password,
        email:    formData.email || undefined,
        role:     "user",
      });
      if (!data.success) throw new Error(data.message || "Registration failed");
      // Auto-login after successful registration
      try {
        const loginRes = await axios.post(`${API_BASE}/api/users/login`, {
          phone:    formData.phone,
          password: formData.password,
        });
        if (loginRes.data.success) {
          const { user: u, token: t } = loginRes.data.data;
          setUser(u);
          setToken(t);
          saveSession(u, t);
        }
      } catch {
        // auto-login failed silently — user can sign in manually
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Registration failed. Please try again.";
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    clearSession();
  };

  const updateUser = (data: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    setUser(updated);
    if (token) saveSession(updated, token);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated: !!user, isLoading, login, register, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
