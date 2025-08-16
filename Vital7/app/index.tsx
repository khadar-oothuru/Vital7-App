import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from "../context/AuthContext"
import "../global.css"


export default function Index() {
  const { isAuthenticated, isLoading, user, getDashboardRoute } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated && user) {
        // Route to appropriate dashboard based on user role
        const dashboardRoute = getDashboardRoute(user);
        router.replace(dashboardRoute);
      } else {
        // Not authenticated, redirect to splash/onboarding
        router.replace('/SplashScreen');
      }
    }
  }, [isAuthenticated, isLoading, user, router]);

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  // This should not be reached due to redirects above
  return (
    <View style={styles.container}>
      <Text>Redirecting...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
});