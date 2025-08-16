import * as Google from "expo-auth-session/providers/google";
import * as Facebook from "expo-auth-session/providers/facebook";
import * as AuthSession from "expo-auth-session";
import API_CONFIG from "../api/config";

// Google Authentication
export const useGoogleAuth = () => {
  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: API_CONFIG.GOOGLE_CLIENT_ID.ios,
    iosClientId: API_CONFIG.GOOGLE_CLIENT_ID.ios,
    androidClientId: API_CONFIG.GOOGLE_CLIENT_ID.android,
    webClientId: API_CONFIG.GOOGLE_CLIENT_ID.web,
    scopes: ["profile", "email"],
  });

  return {
    request,
    response,
    promptAsync,
  };
};

// Facebook Authentication
export const useFacebookAuth = () => {
  const [request, response, promptAsync] = Facebook.useAuthRequest({
    clientId: API_CONFIG.FACEBOOK_APP_ID,
    scopes: ["public_profile", "email"],
  });

  return {
    request,
    response,
    promptAsync,
  };
};

// Extract user info from Google response
export const extractGoogleUserInfo = async (accessToken) => {
  try {
    const userInfoResponse = await fetch(
      `https://www.googleapis.com/oauth2/v1/userinfo?access_token=${accessToken}`
    );

    if (!userInfoResponse.ok) {
      throw new Error("Failed to fetch Google user info");
    }

    const userInfo = await userInfoResponse.json();

    return {
      email: userInfo.email,
      first_name: userInfo.given_name || "",
      last_name: userInfo.family_name || "",
      picture: userInfo.picture || null,
    };
  } catch (error) {
    console.error("Error extracting Google user info:", error);
    throw error;
  }
};

// Extract user info from Facebook response
export const extractFacebookUserInfo = async (accessToken) => {
  try {
    const userInfoResponse = await fetch(
      `https://graph.facebook.com/me?fields=id,email,first_name,last_name,picture&access_token=${accessToken}`
    );

    if (!userInfoResponse.ok) {
      throw new Error("Failed to fetch Facebook user info");
    }

    const userInfo = await userInfoResponse.json();

    return {
      email: userInfo.email,
      first_name: userInfo.first_name || "",
      last_name: userInfo.last_name || "",
      picture: userInfo.picture?.data?.url || null,
    };
  } catch (error) {
    console.error("Error extracting Facebook user info:", error);
    throw error;
  }
};

// Social auth result handler
export const handleSocialAuthResponse = async (
  response,
  provider,
  extractUserInfo
) => {
  if (response?.type === "success") {
    try {
      const { access_token } = response.params;
      const userInfo = await extractUserInfo(access_token);

      return {
        success: true,
        accessToken: access_token,
        userInfo,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  } else if (response?.type === "error") {
    return {
      success: false,
      error: response.error?.message || `${provider} authentication failed`,
    };
  } else if (response?.type === "cancel") {
    return {
      success: false,
      error: `${provider} authentication cancelled`,
    };
  }

  return {
    success: false,
    error: "Unknown authentication error",
  };
};
