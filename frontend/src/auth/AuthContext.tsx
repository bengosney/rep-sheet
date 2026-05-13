import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import client from "@/api/client";
import logger from "@/logger";

const log = logger.child({ module: "auth" });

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
        const parsed = JSON.parse(cached);
        log.debug({ email: parsed.email }, "restored session from cache");
        return parsed;
      } catch {
        log.warn("failed to parse cached user — clearing");
        localStorage.removeItem("cachedUser");
      }
    } else {
      log.debug("no cached session found");
    }
    return null;
  });
  const loading = false;

  useEffect(() => {
    function handleSessionExpired() {
      log.warn("session expired — logging out");
      setUser(null);
    }
    window.addEventListener("auth:sessionExpired", handleSessionExpired);
    return () => window.removeEventListener("auth:sessionExpired", handleSessionExpired);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    log.info({ email }, "login attempt");
    const { data, error } = await client.POST("/api/auth/token/", {
      body: { email, password },
    });
    if (error) {
      log.warn({ email }, "login failed");
      throw new Error("Login failed");
    }
    localStorage.setItem("accessToken", data.access_token);
    localStorage.setItem("refreshToken", data.refresh_token);
    // API doesn't expose a /me/ endpoint — store email directly
    const userData: User = { id: 0, email };
    localStorage.setItem("cachedUser", JSON.stringify(userData));
    setUser(userData);
    log.info({ email }, "login successful");
  }, []);

  const register = useCallback(
    async (email: string, password: string) => {
      log.info({ email }, "registration attempt");
      const { data, error } = await client.POST("/api/auth/register/", {
        body: { email, password },
      });
      if (error) {
        log.warn({ email }, "registration failed");
        throw new Error("Registration failed");
      }
      const userData: User = { id: data.id, email: data.email };
      localStorage.setItem("cachedUser", JSON.stringify(userData));
      log.info({ email }, "registration successful — proceeding to login");
      await login(email, password);
    },
    [login],
  );

  const logout = useCallback(() => {
    log.info("logout");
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
