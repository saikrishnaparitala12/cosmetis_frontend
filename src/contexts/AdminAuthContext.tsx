import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";

export interface User {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  role?: string;
  twofactorenabled?: boolean;
}

export interface LoginRequest {
  email: string;
  token: string;
}

export interface LoginResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
  message: string;
}

interface AdminAuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginRequest) => Promise<LoginResponse>;
  saveSession: (token: string, user: User) => void;
  logout: () => void;
  checkAuth: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

const adminAuthApi = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    try {
      const { data } = await axios.post(`${API_BASE}/api/users/admin-login`, credentials);
      return data;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Login failed";
      throw new Error(msg);
    }
  },

  setup2FA: async (payload: { email: string }) => {
    const { data } = await axios.post(`${API_BASE}/api/users/2fa/setup`, payload);
    return data;
  },

  verify2FASetup: async (payload: LoginRequest) => {
    const { data } = await axios.post(`${API_BASE}/api/users/2fa/verify-setup`, payload);
    return data;
  },

  saveSession: (token: string, user: User) => {
    localStorage.setItem("adminToken", token);
    localStorage.setItem("adminUser", JSON.stringify(user));
  },

  logout: () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
  },

  getCurrentUser: (): User | null => {
    const user = localStorage.getItem("adminUser");
    if (!user) return null;
    try {
      return JSON.parse(user) as User;
    } catch {
      adminAuthApi.logout();
      return null;
    }
  },

  getAuthToken: (): string | null => {
    return localStorage.getItem("adminToken");
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem("adminToken");
  },
};

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = useCallback(() => {
    const storedUser = adminAuthApi.getCurrentUser();
    const token = adminAuthApi.getAuthToken();
    setUser(storedUser && token ? storedUser : null);
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const saveSession = (token: string, nextUser: User) => {
    adminAuthApi.saveSession(token, nextUser);
    setUser(nextUser);
    setError(null);
  };

  const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await adminAuthApi.login(credentials);
      if (response.success && response.data?.token) {
        saveSession(response.data.token, response.data.user);
      }
      return response;
    } catch (err) {
      const errorMessage = axios.isAxiosError(err)
        ? err.response?.data?.message || err.message || "Login failed"
        : "Login failed";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    adminAuthApi.logout();
    setUser(null);
    setError(null);
  };

  const value: AdminAuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
    login,
    saveSession,
    logout,
    checkAuth,
  };

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
};

export { adminAuthApi };