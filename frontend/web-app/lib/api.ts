const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export const API_ENDPOINTS = {
  auth: {
    login: "/api/auth/login",
    register: "/api/auth/register",
    refresh: "/api/auth/refresh",
    me: "/api/auth/me",
    logout: "/api/auth/logout",
    health: "/health",
  },
  subscriptions: {
    plans: "/api/subscriptions/plans",
    subscribe: "/api/subscriptions/subscribe",
    cancel: "/api/subscriptions/cancel",
    me: "/api/subscriptions/me",
    webhook: "/api/subscriptions/webhook",
  },
};

export async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const fullUrl = url.startsWith("http") ? url : `${API_URL}${url}`;

  try {
    const response = await fetch(fullUrl, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorDetail = "Request failed";
      try {
        const error = await response.json();
        errorDetail = error.detail || `HTTP ${response.status}`;
      } catch {
        const text = await response.text().catch(() => "");
        errorDetail = text ? `Error ${response.status}: ${text.substring(0, 100)}` : `HTTP ${response.status}`;
      }
      throw new Error(errorDetail);
    }

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return response.json();
    }
    return response.text();
  } catch (error) {
    if (error instanceof TypeError && error.message === "Failed to fetch") {
      console.error("Network error - Failed to fetch. API_URL:", API_URL, "URL:", url);
      throw new Error(`Network error: Cannot reach ${API_URL}. Check network connection.`);
    }
    throw error;
  }
}

export async function fetchWithoutAuth(url: string, options: RequestInit = {}) {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const fullUrl = url.startsWith("http") ? url : `${API_URL}${url}`;

  try {
    const response = await fetch(fullUrl, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorDetail = "Request failed";
      try {
        const error = await response.json();
        errorDetail = error.detail || `HTTP ${response.status}`;
      } catch {
        errorDetail = `HTTP ${response.status}`;
      }
      throw new Error(errorDetail);
    }

    return response.json();
  } catch (error) {
    if (error instanceof TypeError && error.message === "Failed to fetch") {
      throw new Error(`Network error: Cannot reach ${API_URL}`);
    }
    throw error;
  }
}

export { API_URL };
