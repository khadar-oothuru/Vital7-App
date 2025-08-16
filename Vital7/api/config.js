import { Platform } from "react-native";

// API Configuration
const API_CONFIG = {

  BASE_URL:
    Platform.OS === "android"
      ? "http://10.0.2.2:8000/api" 
      : "http://localhost:8000/api",


  // BASE_URL: 'https://your-production-api.com/api',

  TIMEOUT: 10000, // 10 seconds

  // Social Auth Configuration
  GOOGLE_CLIENT_ID: {
    ios: "your-ios-google-client-id",
    android: "your-android-google-client-id",
    web: "your-web-google-client-id",
  },

  FACEBOOK_APP_ID: "your-facebook-app-id",
};

export default API_CONFIG;
