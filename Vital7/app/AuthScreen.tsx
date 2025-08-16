

import React from 'react';
import { View, Text, Image, TouchableOpacity, SafeAreaView, StatusBar } from 'react-native';
import { colors } from '../components/theme/colors';
import { useRouter } from 'expo-router';

export default function AuthScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      <View style={{ 
        flex: 1, 
        alignItems: 'center', 
        justifyContent: 'center',
        paddingHorizontal: 24,
        paddingTop: 100,
        paddingBottom: 32 
      }}>
        <Image
          source={require('../assets/images/vitalsLogo.png')}
          style={{ width: 120, height: 120, marginBottom: 32 }}
          resizeMode="contain"
        />
        <Text style={{ 
          fontSize: 30, 
          fontWeight: 'bold', 
          marginBottom: 16, 
          color: colors.tealDark 
        }}>
          Vitals 7
        </Text>
        <Text style={{ 
          fontSize: 20, 
          fontWeight: 'bold', 
          marginBottom: 8, 
          color: colors.black 
        }}>
          Let's get started!
        </Text>
        <Text style={{ 
          textAlign: 'center', 
          marginBottom: 48, 
          width: '75%', 
          color: colors.gray400,
          fontSize: 16,
          lineHeight: 22
        }}>
          Login to enjoy the features we've provided, and stay healthy!
        </Text>
        <TouchableOpacity
          style={{ 
            width: 256, 
            borderRadius: 30, 
            marginBottom: 16,
            backgroundColor: colors.tealDark, 
            height: 60, 
            justifyContent: 'center',
            alignItems: 'center'
          }}
          onPress={() => router.push('/(Auth)/LoginScreen')}
        >
          <Text style={{ 
            fontSize: 18, 
            fontWeight: '600', 
            color: colors.white 
          }}>
            Login
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{ 
            width: 256, 
            borderRadius: 30,
            borderColor: colors.tealDark, 
            borderWidth: 2, 
            height: 60, 
            justifyContent: 'center',
            alignItems: 'center'
          }}
          onPress={() => router.push('/(Auth)/SignUp')}
        >
          <Text style={{ 
            fontSize: 18, 
            fontWeight: '600', 
            color: colors.tealDark 
          }}>
            Sign Up
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
