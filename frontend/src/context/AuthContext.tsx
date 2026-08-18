import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "../types/index";
import { authApi } from "../api/client";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  loginDemo: () => Promise<void>;
  register: (name: string, email: string, pass: string, phone?: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("finwise_access_token");
      const storedUser = localStorage.getItem("finwise_user");

      if (token && storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {
          localStorage.clear();
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, pass: string) => {
    const res = await authApi.login({ email, password: pass });
    localStorage.setItem("finwise_access_token", res.accessToken);
    localStorage.setItem("finwise_refresh_token", res.refreshToken);
    localStorage.setItem("finwise_user", JSON.stringify(res.user));
    setUser(res.user);
  };

  const loginDemo = async () => {
    await login("demo@finwise.com", "password123");
  };

  const register = async (name: string, email: string, pass: string, phone?: string) => {
    const res = await authApi.register({ name, email, password: pass, phone });
    localStorage.setItem("finwise_access_token", res.accessToken);
    localStorage.setItem("finwise_refresh_token", res.refreshToken);
    localStorage.setItem("finwise_user", JSON.stringify(res.user));
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem("finwise_access_token");
    localStorage.removeItem("finwise_refresh_token");
    localStorage.removeItem("finwise_user");
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        loginDemo,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};