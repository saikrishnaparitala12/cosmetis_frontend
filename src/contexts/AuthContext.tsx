import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import axios from "axios";
import { apiUrl } from "@/lib/api/config";
import { isDemoMode } from "@/demo/commerceRepository";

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
  password?: string;
  email?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (phone: string, password?: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);
const SESSION_KEY = "beauty_boutique_demo_session_v1";

function loadSession(): { user: User; token: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const value = localStorage.getItem(SESSION_KEY);
    return value ? (JSON.parse(value) as { user: User; token: string }) : null;
  } catch {
    return null;
  }
}

function saveSession(user: User, token: string) {
  if (typeof window !== "undefined")
    localStorage.setItem(SESSION_KEY, JSON.stringify({ user, token }));
}

function clearSession() {
  if (typeof window !== "undefined") localStorage.removeItem(SESSION_KEY);
}

function apiUnavailable(error: unknown) {
  const status = (error as { response?: { status?: number } } | undefined)?.response?.status;
  return status == null || status === 404 || status >= 500;
}

function demoUser(phone: string, name?: string, email?: string): User {
  return {
    id: "demo-user",
    name: name?.trim() || "Beauty Boutique Shopper",
    phone: phone.replace(/\D/g, ""),
    email: email?.trim() || "shopper@beautyboutique.example",
    role: "customer",
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const session = loadSession();
    if (session) {
      setUser(session.user);
      setToken(session.token);
    }
  }, []);

  async function login(phone: string, password?: string) {
    setIsLoading(true);
    try {
      if (isDemoMode) {
        const digits = phone.replace(/\D/g, "");
        if (!digits) throw new Error("Enter a mobile number to continue.");
        const demoUser: User = {
          id: "demo-user",
          name: "Beauty Boutique Shopper",
          phone: digits,
          email: "shopper@beautyboutique.example",
          role: "customer",
        };
        setUser(demoUser);
        setToken("demo-session");
        saveSession(demoUser, "demo-session");
        return;
      }

      const { data } = await axios.post(apiUrl("/api/users/login"), { phone, password });
      if (!data.success) throw new Error(data.message || "Login failed");
      const { user: loggedInUser, token: sessionToken } = data.data;
      setUser(loggedInUser);
      setToken(sessionToken);
      saveSession(loggedInUser, sessionToken);
    } catch (error: unknown) {
      if (!isDemoMode && apiUnavailable(error)) {
        const fallbackUser = demoUser(phone);
        setUser(fallbackUser);
        setToken("demo-session");
        saveSession(fallbackUser, "demo-session");
        return;
      }
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.message ?? error.message ?? "Login failed.");
      }
      throw error instanceof Error ? error : new Error("Login failed.");
    } finally {
      setIsLoading(false);
    }
  }

  async function register(formData: RegisterData) {
    setIsLoading(true);
    try {
      if (isDemoMode) {
        const demoUser: User = {
          id: "demo-user",
          name: formData.name.trim() || "Beauty Boutique Shopper",
          phone: formData.phone.replace(/\D/g, ""),
          email: formData.email?.trim() || "shopper@beautyboutique.example",
          role: "customer",
        };
        setUser(demoUser);
        setToken("demo-session");
        saveSession(demoUser, "demo-session");
        return;
      }

      const { data } = await axios.post(apiUrl("/api/users/register"), {
        name: formData.name,
        phone: formData.phone,
        password: formData.password ?? "",
        email: formData.email || undefined,
        role: "user",
      });
      if (!data.success) throw new Error(data.message || "Registration failed");
      const loginResult = await axios.post(apiUrl("/api/users/login"), {
        phone: formData.phone,
        password: formData.password ?? "",
      });
      if (loginResult.data.success) {
        const { user: registeredUser, token: sessionToken } = loginResult.data.data;
        setUser(registeredUser);
        setToken(sessionToken);
        saveSession(registeredUser, sessionToken);
      }
    } catch (error: unknown) {
      if (!isDemoMode && apiUnavailable(error)) {
        const fallbackUser = demoUser(formData.phone, formData.name, formData.email);
        setUser(fallbackUser);
        setToken("demo-session");
        saveSession(fallbackUser, "demo-session");
        return;
      }
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.message ?? error.message ?? "Registration failed.");
      }
      throw error instanceof Error ? error : new Error("Registration failed.");
    } finally {
      setIsLoading(false);
    }
  }

  function logout() {
    setUser(null);
    setToken(null);
    clearSession();
  }

  function updateUser(data: Partial<User>) {
    if (!user) return;
    const updatedUser = { ...user, ...data };
    setUser(updatedUser);
    if (token) saveSession(updatedUser, token);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
