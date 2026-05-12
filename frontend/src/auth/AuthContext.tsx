import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import client from "@/api/client";

interface User {
  id: number;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const cached = localStorage.getItem("cachedUser");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        localStorage.removeItem("cachedUser");
      }
    }
    return null;
  });
  const loading = false;

  const login = useCallback(async (email: string, password: string) => {
    const { data, error } = await client.POST("/api/auth/token/", {
      body: { email, password },
    });
    if (error) throw new Error("Login failed");
    localStorage.setItem("accessToken", data.access_token);
    localStorage.setItem("refreshToken", data.refresh_token);
    // API doesn't expose a /me/ endpoint — store email directly
    const userData: User = { id: 0, email };
    localStorage.setItem("cachedUser", JSON.stringify(userData));
    setUser(userData);
  }, []);

  const register = useCallback(
    async (email: string, password: string) => {
      const { data, error } = await client.POST("/api/auth/register/", {
        body: { email, password },
      });
      if (error) throw new Error("Registration failed");
      const userData: User = { id: data.id, email: data.email };
      localStorage.setItem("cachedUser", JSON.stringify(userData));
      // Login after register
      await login(email, password);
    },
    [login],
  );

  const logout = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("cachedUser");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
