import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import API_CONFIG from "./config";

class ApiClient {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    this.timeout = API_CONFIG.TIMEOUT;

    // Create axios instance
    this.axiosInstance = axios.create({
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Add request interceptor to include auth token
    this.axiosInstance.interceptors.request.use(
      async (config) => {
        const token = await this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor to handle token refresh
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = await this.getRefreshToken();
            if (refreshToken) {
              const newTokens = await this.refreshAccessToken(refreshToken);
              await this.setAuthTokens(newTokens.access, refreshToken);

              // Retry original request with new token
              originalRequest.headers.Authorization = `Bearer ${newTokens.access}`;
              return this.axiosInstance(originalRequest);
            }
          } catch (refreshError) {
            console.log("Token refresh failed:", refreshError);
            await this.clearAuthTokens();
            // Redirect to login or emit event
          }
        }

        return Promise.reject(error);
      }
    );
  }

  async getAuthToken() {
    try {
      return await AsyncStorage.getItem("accessToken");
    } catch (error) {
      console.error("Error getting auth token:", error);
      return null;
    }
  }

  async getRefreshToken() {
    try {
      return await AsyncStorage.getItem("refreshToken");
    } catch (error) {
      console.error("Error getting refresh token:", error);
      return null;
    }
  }

  async setAuthTokens(accessToken, refreshToken) {
    try {
      await Promise.all([
        AsyncStorage.setItem("accessToken", accessToken),
        AsyncStorage.setItem("refreshToken", refreshToken),
      ]);
    } catch (error) {
      console.error("Error setting auth tokens:", error);
    }
  }

  async clearAuthTokens() {
    try {
      await Promise.all([
        AsyncStorage.removeItem("accessToken"),
        AsyncStorage.removeItem("refreshToken"),
        AsyncStorage.removeItem("userData"),
      ]);
    } catch (error) {
      console.error("Error clearing auth tokens:", error);
    }
  }

  async refreshAccessToken(refreshToken) {
    try {
      const response = await axios.post(
        `${this.baseURL}/accounts/token/refresh/`,
        {
          refresh: refreshToken,
        }
      );
      return response.data;
    } catch (error) {
      throw new ApiError("Token refresh failed", 401);
    }
  }

  async request(endpoint, options = {}) {
    try {
      const response = await this.axiosInstance({
        url: endpoint,
        method: options.method || "GET",
        data: options.body || options.data,
        params: options.params,
        headers: options.headers,
        ...options,
      });

      return response.data;
    } catch (error) {
      if (error.response) {
        // Server responded with error status
        const errorData = error.response.data;
        throw new ApiError(
          errorData.message ||
            errorData.detail ||
            `HTTP ${error.response.status}`,
          error.response.status,
          errorData
        );
      } else if (error.request) {
        // Request was made but no response received
        throw new ApiError("Network error - no response received", 0);
      } else {
        // Something else happened
        throw new ApiError(error.message || "Request failed", 0);
      }
    }
  }

  async get(endpoint, params = {}) {
    return this.request(endpoint, { method: "GET", params });
  }

  async post(endpoint, data = {}) {
    return this.request(endpoint, { method: "POST", data });
  }

  async put(endpoint, data = {}) {
    return this.request(endpoint, { method: "PUT", data });
  }

  async patch(endpoint, data = {}) {
    return this.request(endpoint, { method: "PATCH", data });
  }

  async delete(endpoint) {
    return this.request(endpoint, { method: "DELETE" });
  }

  // Helper method to check if user is authenticated
  async isAuthenticated() {
    const token = await this.getAuthToken();
    if (!token) return false;

    try {
      // Verify token by making a simple request
      await this.get("/accounts/users/profile/");
      return true;
    } catch (error) {
      return false;
    }
  }
}

class ApiError extends Error {
  constructor(message, status, data = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export { ApiError };
export default new ApiClient();
