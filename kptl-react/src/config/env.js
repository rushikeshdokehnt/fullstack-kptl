export const env = {
  APP_ENV: import.meta.env.VITE_APP_ENV || "local",
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1",
};
