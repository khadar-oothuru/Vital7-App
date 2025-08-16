import apiClient, { ApiError } from "../client";
import AsyncStorage from "@react-native-async-storage/async-storage";

class AuthService {
  // Regular signup with email and password
  async signup(userData) {
    try {
      // Split full name into first and last name
      const nameParts = userData.fullName.trim().split(" ");
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";

      const response = await apiClient.post("/accounts/register/", {
        username: userData.email, // Using email as username
        email: userData.email,
        full_name: userData.fullName,
        first_name: firstName,
        last_name: lastName,
        password: userData.password,
        confirm_password: userData.confirmPassword,
        role: userData.role,
        phone: userData.phone,
      });

      if (response.access && response.refresh) {
        await this.setAuthData(
          response.access,
          response.refresh,
          response.user
        );
      }

      return response;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Regular login with email and password
  async login(email, password) {
    try {
      const response = await apiClient.post("/accounts/login/", {
        email,
        password,
      });

      if (response.access && response.refresh) {
        await this.setAuthData(
          response.access,
          response.refresh,
          response.user
        );
      }

      return response;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Google OAuth login/signup
  async googleAuth(googleToken, userInfo, role = "patient") {
    try {
      const response = await apiClient.post("/accounts/google-auth/", {
        access_token: googleToken,
        user_info: userInfo,
        role: role,
      });

      if (response.access && response.refresh) {
        await this.setAuthData(
          response.access,
          response.refresh,
          response.user
        );
      }

      return response;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Facebook OAuth login/signup
  async facebookAuth(facebookToken, userInfo, role = "patient") {
    try {
      const response = await apiClient.post("/accounts/facebook-auth/", {
        access_token: facebookToken,
        user_info: userInfo,
        role: role,
      });

      if (response.access && response.refresh) {
        await this.setAuthData(
          response.access,
          response.refresh,
          response.user
        );
      }

      return response;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Get current user profile
  async getCurrentUser() {
    try {
      return await apiClient.get("/accounts/users/profile/");
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Update user profile
  async updateProfile(userData) {
    try {
      return await apiClient.patch("/accounts/users/update_profile/", userData);
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Logout
  async logout() {
    try {
      await apiClient.post("/accounts/logout/");
    } catch (error) {
      // Even if logout fails on server, clear local data
      console.warn("Logout request failed:", error.message);
    } finally {
      await this.clearAuthData();
    }
  }

  // Change password
  async changePassword(oldPassword, newPassword) {
    try {
      const response = await apiClient.post("/accounts/change-password/", {
        old_password: oldPassword,
        new_password: newPassword,
      });

      // Update tokens if new ones are provided
      if (response.access && response.refresh) {
        const userData = await this.getStoredUser();
        await this.setAuthData(response.access, response.refresh, userData);
      }

      return response;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Request password reset with email or phone
  async requestPasswordReset(emailOrPhone, isPhone = false) {
    try {
      const payload = isPhone
        ? { phone: emailOrPhone }
        : { email: emailOrPhone };

      return await apiClient.post("/accounts/password-reset/", payload);
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Verify OTP code
  async verifyOTP(emailOrPhone, otpCode, isPhone = false) {
    try {
      const payload = {
        otp_code: otpCode,
        ...(isPhone ? { phone: emailOrPhone } : { email: emailOrPhone }),
      };

      return await apiClient.post("/accounts/verify-otp/", payload);
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Confirm password reset with OTP
  async confirmPasswordReset(
    emailOrPhone,
    otpCode,
    newPassword,
    confirmPassword,
    isPhone = false
  ) {
    try {
      const payload = {
        otp_code: otpCode,
        new_password: newPassword,
        confirm_password: confirmPassword,
        ...(isPhone ? { phone: emailOrPhone } : { email: emailOrPhone }),
      };

      return await apiClient.post("/accounts/password-reset-confirm/", payload);
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Refresh access token
  async refreshToken() {
    try {
      const refreshToken = await AsyncStorage.getItem("refreshToken");
      if (!refreshToken) {
        throw new Error("No refresh token available");
      }

      const response = await apiClient.post("/accounts/token/refresh/", {
        refresh: refreshToken,
      });

      if (response.access) {
        await AsyncStorage.setItem("accessToken", response.access);
        return response.access;
      }

      throw new Error("Invalid refresh token response");
    } catch (error) {
      await this.clearAuthData();
      throw this.handleAuthError(error);
    }
  }

  // Verify token
  async verifyToken() {
    try {
      const accessToken = await AsyncStorage.getItem("accessToken");
      if (!accessToken) {
        return false;
      }

      await apiClient.post("/accounts/token/verify/", {
        token: accessToken,
      });

      return true;
    } catch (error) {
      return false;
    }
  }

  // Check if user is authenticated
  async isAuthenticated() {
    try {
      const accessToken = await AsyncStorage.getItem("accessToken");
      if (!accessToken) return false;

      // Try to verify token first
      const isValid = await this.verifyToken();
      if (isValid) return true;

      // If verification fails, try to refresh
      try {
        await this.refreshToken();
        return true;
      } catch (refreshError) {
        console.warn("Token refresh failed:", refreshError.message);
        await this.clearAuthData();
        return false;
      }
    } catch (error) {
      console.warn("Authentication check failed:", error.message);
      await this.clearAuthData();
      return false;
    }
  }

  // Get stored user data
  async getStoredUser() {
    try {
      const userData = await AsyncStorage.getItem("userData");
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error("Error getting stored user data:", error);
      return null;
    }
  }

  // Get stored tokens
  async getStoredTokens() {
    try {
      const [accessToken, refreshToken] = await Promise.all([
        AsyncStorage.getItem("accessToken"),
        AsyncStorage.getItem("refreshToken"),
      ]);
      return { accessToken, refreshToken };
    } catch (error) {
      console.error("Error getting stored tokens:", error);
      return { accessToken: null, refreshToken: null };
    }
  }

  // Private helper methods
  async setAuthData(accessToken, refreshToken, user) {
    try {
      await Promise.all([
        AsyncStorage.setItem("accessToken", accessToken),
        AsyncStorage.setItem("refreshToken", refreshToken),
        AsyncStorage.setItem("userData", JSON.stringify(user)),
      ]);
    } catch (error) {
      console.error("Error storing auth data:", error);
      throw new Error("Failed to store authentication data");
    }
  }

  async clearAuthData() {
    try {
      await Promise.all([
        AsyncStorage.removeItem("accessToken"),
        AsyncStorage.removeItem("refreshToken"),
        AsyncStorage.removeItem("userData"),
      ]);
    } catch (error) {
      console.error("Error clearing auth data:", error);
    }
  }

  handleAuthError(error) {
    if (error instanceof ApiError) {
      // Handle specific auth errors
      switch (error.status) {
        case 400: {
          // Bad request - likely validation errors
          const errorData = error.data;
          if (errorData && typeof errorData === "object") {
            // Extract first error message from validation errors
            const firstErrorKey = Object.keys(errorData)[0];
            const firstError = errorData[firstErrorKey];
            if (Array.isArray(firstError)) {
              return new Error(firstError[0]);
            }
            return new Error(firstError || "Invalid data provided");
          }
          return new Error(error.message || "Invalid data provided");
        }
        case 401:
          this.clearAuthData();
          return new Error("Invalid credentials or session expired");
        case 403:
          return new Error("Access denied");
        case 409:
          return new Error("User already exists");
        case 422:
          return new Error(error.data.message || "Invalid data provided");
        default:
          return new Error(error.message || "Authentication failed");
      }
    }
    return error;
  }
}

export default new AuthService();
