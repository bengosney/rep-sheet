import createClient, { type Middleware } from "openapi-fetch";
import type { paths } from "./schema";
import config from "@/config";
import logger from "@/logger";

const log = logger.child({ module: "apiClient" });

const authMiddleware: Middleware = {
  async onRequest({ request }) {
    const token = localStorage.getItem("accessToken");
    if (token) {
      request.headers.set("Authorization", `Bearer ${token}`);
    }
    return request;
  },
  async onResponse({ request, response }) {
    if (response.status !== 401) return response;

    const refresh = localStorage.getItem("refreshToken");
    if (!refresh) {
      log.debug("token refresh skipped: no refresh token");
      return response;
    }

    log.debug("refreshing access token");
    const refreshRes = await fetch(
      `${config.apiBaseUrl}/api/auth/token/refresh/`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refresh }),
      },
    );

    if (!refreshRes.ok) {
      log.warn({ status: refreshRes.status }, "token refresh failed — clearing session");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("cachedUser");
      window.dispatchEvent(new CustomEvent("auth:sessionExpired"));
      return response;
    }

    const data = await refreshRes.json();
    localStorage.setItem("accessToken", data.access_token);
    localStorage.setItem("refreshToken", data.refresh_token);
    log.debug("access token refreshed");

    // Retry original request with new token
    const retryRequest = new Request(request, {
      headers: new Headers(request.headers),
    });
    retryRequest.headers.set("Authorization", `Bearer ${data.access_token}`);
    return fetch(retryRequest);
  },
};

const client = createClient<paths>({
  baseUrl: config.apiBaseUrl,
});

client.use(authMiddleware);

export default client;
