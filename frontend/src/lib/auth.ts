import createClient from "openapi-fetch";
import type { paths, components } from "./api/v1";
import { setIDBToken, clearIDBTokens } from "./token-store";

type Tokens = components["schemas"]["ObtainTokensResponse"];

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens(tokens: Tokens): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access_token);
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh_token);
  void setIDBToken(ACCESS_TOKEN_KEY, tokens.access_token);
  void setIDBToken(REFRESH_TOKEN_KEY, tokens.refresh_token);
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  void clearIDBTokens();
}

export function isAuthenticated(): boolean {
  return getRefreshToken() !== null;
}

const authClient = createClient<paths>({ baseUrl: "http://localhost:8000/" });

export async function login(email: string, password: string): Promise<void> {
  const { data, error } = await authClient.POST("/api/auth/token/", {
    body: { email, password },
  });

  if (error || !data) {
    throw new Error("Login failed");
  }

  setTokens(data);
}

export async function refreshTokens(): Promise<boolean> {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    return false;
  }

  const { data, error } = await authClient.POST("/api/auth/token/refresh/", {
    body: { refresh_token: refreshToken },
  });

  if (error || !data) {
    clearTokens();
    return false;
  }

  setTokens(data);
  return true;
}

export function logout(): void {
  clearTokens();
}
