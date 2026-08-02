import { API_BASE_URL, API_TIMEOUT } from "../../lib/env";
import { ApiError, TimeoutError, NetworkError, ValidationError } from "./errors";

async function fetchWithRetry(url: string, options: RequestInit, timeout: number, retries = 1): Promise<Response> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      if (response.status === 422 || response.status === 400) {
        const errorData = await response.json().catch(() => ({}));
        throw new ValidationError(errorData.detail || "Validation Error");
      }
      throw new ApiError(response.status, `HTTP Error: ${response.statusText}`);
    }

    return response;
  } catch (error: any) {
    if (error.name === "AbortError") {
      if (retries > 0) {
        return fetchWithRetry(url, options, timeout, retries - 1);
      }
      throw new TimeoutError();
    }
    
    if (error instanceof ApiError || error instanceof ValidationError) {
      throw error;
    }

    if (retries > 0) {
      return fetchWithRetry(url, options, timeout, retries - 1);
    }
    
    throw new NetworkError(error.message);
  }
}

async function request<T>(method: string, endpoint: string, data?: any): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  const options: RequestInit = {
    method,
    headers,
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  const response = await fetchWithRetry(url, options, API_TIMEOUT);
  
  try {
    return await response.json();
  } catch (error) {
    throw new ApiError(response.status, "Invalid JSON response");
  }
}

export const apiClient = {
  get: <T>(endpoint: string) => request<T>("GET", endpoint),
  post: <T>(endpoint: string, data: any) => request<T>("POST", endpoint, data),
  put: <T>(endpoint: string, data: any) => request<T>("PUT", endpoint, data),
  delete: <T>(endpoint: string) => request<T>("DELETE", endpoint),
};
