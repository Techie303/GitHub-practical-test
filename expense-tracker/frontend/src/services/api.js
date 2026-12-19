// Public backend API base URL (never put secrets or database URIs in VITE_ vars).
// In production, defaults to same-origin "/api" (recommended with Vercel rewrite proxy).
const DEFAULT_API_BASE = import.meta.env.PROD
  ? "/api"
  : "http://localhost:5001/api";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || DEFAULT_API_BASE
).replace(/\/+$/, "");

async function apiRequest(endpoint, options = {}) {
  const { body, headers, ...rest } = options;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      credentials: "include", // Sends/receives HTTP-only auth cookie automatically
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      ...rest,
    });
  } catch {
    const error = new Error(
      "Unable to reach the server. Make sure the backend is running."
    );
    error.status = 0;
    throw error;
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  }

  if (!response.ok) {
    const error = new Error(
      data?.message || `Request failed with status ${response.status}.`
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

// Authentication
export function registerUser(payload) {
  return apiRequest("/auth/register", { method: "POST", body: payload });
}

export function loginUser(payload) {
  return apiRequest("/auth/login", { method: "POST", body: payload });
}

export function logoutUser() {
  return apiRequest("/auth/logout", { method: "POST" });
}

export function getCurrentUser() {
  return apiRequest("/auth/me");
}

export function updateUserProfile(payload) {
  return apiRequest("/auth/me", { method: "PUT", body: payload });
}

// Categories
export function getCategories() {
  return apiRequest("/categories");
}

export function createCategory(payload) {
  return apiRequest("/categories", { method: "POST", body: payload });
}

// Transactions
export function getTransactions() {
  return apiRequest("/transactions");
}

export function createTransaction(payload) {
  return apiRequest("/transactions", { method: "POST", body: payload });
}

export function updateTransaction(transactionId, payload) {
  return apiRequest(`/transactions/${transactionId}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteTransaction(transactionId) {
  return apiRequest(`/transactions/${transactionId}`, { method: "DELETE" });
}
