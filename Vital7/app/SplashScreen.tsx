
import React, { useEffect } from 'react';
import { View, Text, Image } from 'react-native';
import { colors } from '../components/theme/colors';
import { useRouter } from 'expo-router';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      // Replace this with your real authentication logic
      // Example with AsyncStorage:
      // const token = await AsyncStorage.getItem('userToken');
      const isLoggedIn = false; // Set to true if user is logged in

      setTimeout(() => {
        if (isLoggedIn) {
          router.replace('/'); // '/' is the home/index route in expo-router
        } else {
          router.replace('/Onboarding1Screen');
        }
      }, 1200); // Show splash for 1.2 seconds
    };
    checkAuth();
  }, [router]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.tealDark }}>
      <Image source={require('../assets/images/vitalsLogowhite.png')} style={{ width: 120, height: 120, marginBottom: 24 }} resizeMode="contain" />
      <Text style={{ color: colors.white, fontSize: 30, fontWeight: 'bold' }}>Vitals 7</Text>
    </View>
  );
}
