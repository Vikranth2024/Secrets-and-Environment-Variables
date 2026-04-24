// frontend/src/config.js
// Frontend API configuration

// ============================================================
// FIX #5: Reads the API URL from Vite environment variables.
// Set VITE_API_URL in your .env file for local development,
// and in your hosting platform's env config for production.
// Falls back to localhost only during development.
// ============================================================

export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// Helper for making API requests
export const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_URL}${endpoint}`;

  const defaultHeaders = {
    "Content-Type": "application/json",
  };

  // Attach auth token if available
  const token = localStorage.getItem("token");
  if (token) {
    defaultHeaders["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || "Something went wrong");
  }

  return response.json();
};
