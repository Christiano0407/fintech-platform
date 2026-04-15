const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
console.log("API_URL:", API_URL);

export async function fetchWithAuth(url: string, options: RequestInit = {}) {
  console.log("fetchWithAuth called:", url);
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_URL}${url}`, {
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

    return response.json();
  } catch (error) {
    if (error instanceof TypeError && error.message === "Failed to fetch") {
      console.error("Network error - Failed to fetch. API_URL:", API_URL, "URL:", url);
      throw new Error(`Network error: Cannot reach ${API_URL}. Check network connection.`);
    }
    throw error;
  }
}

export { API_URL };
