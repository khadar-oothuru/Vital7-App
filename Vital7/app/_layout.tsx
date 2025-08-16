
import { Stack } from "expo-router";
import { ThemeProvider } from "../components/theme/ThemeContext";
import { AuthProvider } from "../context/AuthContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Stack initialRouteName="SplashScreen">
          <Stack.Screen name="SplashScreen" options={{ headerShown: false }} />
          <Stack.Screen name="Onboarding1Screen" options={{ headerShown: false }} />
          <Stack.Screen name="Onboarding2Screen" options={{ headerShown: false }} />
          <Stack.Screen name="Onboarding3Screen" options={{ headerShown: false }} />
          <Stack.Screen name="AuthScreen" options={{ headerShown: false }} />
          <Stack.Screen name="(Auth)/LoginScreen" options={{ headerShown: false }} />
          <Stack.Screen name="(Auth)/SignUp" options={{ headerShown: false }} />
          <Stack.Screen name="(dashboards)/AdminDashboard" options={{ headerShown: false }} />
          <Stack.Screen name="(dashboards)/PatientDashboard" options={{ headerShown: false }} />
          <Stack.Screen name="(dashboards)/DoctorDashboard" options={{ headerShown: false }} />
          <Stack.Screen name="index" options={{ headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </AuthProvider>
  );
}
