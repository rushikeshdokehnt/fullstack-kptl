import { env } from "../config/env";

const TOKEN_KEY = "kptl_token";
const REFRESH_TOKEN_KEY = "kptl_refresh_token";
let refreshPromise = null;

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  getRefresh: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  setRefresh: (token) => localStorage.setItem(REFRESH_TOKEN_KEY, token),
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

async function refreshAccessToken() {
  const refreshToken = tokenStorage.getRefresh();
  if (!refreshToken) return null;
  if (!refreshPromise) {
    refreshPromise = fetch(`${env.API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Refresh failed");
        const json = await res.json();
        const newToken = json?.data?.token;
        if (!newToken) throw new Error("No token in refresh response");
        tokenStorage.set(newToken);
        if (json?.data?.refreshToken) tokenStorage.setRefresh(json.data.refreshToken);
        return newToken;
      })
      .catch(() => {
        tokenStorage.clear();
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

/**
 * Lightweight HTTP client using native fetch with centralized base URL,
 * Bearer token injection from localStorage, automatic 401 token refresh,
 * and standardized JSON error handling.
 */
async function request(path, options = {}) {
  const url = `${env.API_BASE_URL}${path}`;
  const token = tokenStorage.get();

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  const response = await fetch(url, config);
  if ((response.status === 401 || response.status === 403) && !options._retried && path !== "/auth/refresh" && tokenStorage.getRefresh()) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return request(path, { ...options, _retried: true });
    }
  }
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      (typeof data === "object" && (data?.message || data?.error)) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export const apiClient = {
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, body, options) =>
    request(path, {
      ...options,
      method: "POST",
      body: JSON.stringify(body),
    }),
  put: (path, body, options) =>
    request(path, {
      ...options,
      method: "PUT",
      body: JSON.stringify(body),
    }),
  patch: (path, body, options) =>
    request(path, {
      ...options,
      method: "PATCH",
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    }),
  delete: (path, options) => request(path, { ...options, method: "DELETE" }),
};
