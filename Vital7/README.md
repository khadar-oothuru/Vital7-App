# Vitals7 Mobile App

React Native mobile application for the Vitals7 healthcare platform.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
# or
yarn install
```

### 2. Install Additional Packages

```bash
npx expo install @react-native-async-storage/async-storage expo-auth-session expo-crypto
```

### 3. Configuration

Update the API configuration in `api/config.js`:

```javascript
const API_CONFIG = {
  // Update these URLs to match your backend
  BASE_URL: Platform.OS === 'android' 
    ? 'http://10.0.2.2:8000/api'  // Android emulator
    : 'http://localhost:8000/api',  // iOS simulator
  
  // Add your social authentication credentials
  GOOGLE_CLIENT_ID: {
    ios: 'your-ios-google-client-id',
    android: 'your-android-google-client-id',
    web: 'your-web-google-client-id'
  },
  
  FACEBOOK_APP_ID: 'your-facebook-app-id',
};
```

### 4. Run the App

```bash
npx expo start
```

Then:
- Press `i` to run on iOS simulator
- Press `a` to run on Android emulator
- Scan QR code with Expo Go app on your device

## Features

### Authentication

- **Email/Password Registration** - Users can sign up with email and password
- **Role Selection** - Choose between Patient or Doctor during registration
- **Social Authentication** - Sign up/in with Google and Facebook
- **Form Validation** - Real-time validation with react-hook-form

### User Roles

- **Patient** - Looking for healthcare services
- **Doctor** - Healthcare provider

### API Integration

- Centralized API client with token management
- Automatic token refresh and error handling
- Separate service layers for different features

## Project Structure

```
Vital7/
├── api/                    # API client and services
│   ├── client.js          # HTTP client with auth
│   ├── config.js          # API configuration
│   ├── index.js           # Main exports
│   └── services/          # Service layers
│       ├── authService.js # Authentication service
│       └── index.js       # Service exports
├── app/                   # Expo Router pages
│   └── (Auth)/           # Authentication screens
│       ├── LoginScreen.jsx
│       └── SignUp.jsx
├── components/            # Reusable components
│   ├── common/           # Common UI components
│   └── theme/            # Theme and styling
├── utils/                # Utility functions
│   └── socialAuth.js     # Social authentication helpers
└── assets/               # Images and fonts
```

## Social Authentication Setup

### Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 credentials for each platform:
   - iOS: Bundle ID from `app.json`
   - Android: Package name and SHA-1 fingerprint
   - Web: For development testing
3. Update `GOOGLE_CLIENT_ID` in `api/config.js`

### Facebook OAuth

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app
3. Add Facebook Login product
4. Configure platform settings for iOS and Android
5. Update `FACEBOOK_APP_ID` in `api/config.js`

## Development Notes

### Backend Connection

- **Android Emulator**: Use `10.0.2.2` instead of `localhost`
- **iOS Simulator**: `localhost` works fine
- **Physical Device**: Use your computer's IP address

### Token Management

The app automatically handles:
- Token storage in AsyncStorage
- Adding Authorization header to requests
- Token refresh on expired tokens
- Automatic logout on authentication errors

### Error Handling

- Network errors show user-friendly messages
- Form validation shows real-time feedback
- API errors are properly displayed to users

## Building for Production

### iOS

```bash
npx expo build:ios
```

### Android

```bash
npx expo build:android
```

Make sure to update:
- API URLs in `api/config.js`
- Social auth credentials for production
- App store configuration in `app.json`