import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { useTheme } from "../../components/theme/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function PasswordResetSuccess() {
  const colors = useTheme();
  const router = useRouter();

  const handleLogin = () => {
    router.replace("/LoginScreen");
  };

  if (!colors) return null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      <View
        style={{
          flex: 1,
          paddingHorizontal: 24,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* Success Icon */}
        <View
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: colors.lightTeal || "#e6fffa",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 32,
          }}
        >
          <Ionicons name="checkmark" size={60} color={colors.tealDark} />
        </View>

        {/* Success Title */}
        <Text
          style={{
            fontSize: 32,
            fontWeight: "bold",
            color: colors.black,
            marginBottom: 16,
          }}
        >
          Success
        </Text>

        {/* Success Message */}
        <Text
          style={{
            fontSize: 16,
            color: colors.gray400,
            textAlign: "center",
            lineHeight: 24,
            paddingHorizontal: 32,
            marginBottom: 48,
          }}
        >
          You have successfully reset your password.
        </Text>

        {/* Login Button */}
        <TouchableOpacity
          style={{
            backgroundColor: colors.tealDark,
            borderRadius: 999,
            paddingVertical: 16,
            paddingHorizontal: 48,
            alignItems: "center",
            minWidth: 200,
          }}
          onPress={handleLogin}
        >
          <Text
            style={{
              color: colors.white,
              fontSize: 18,
              fontWeight: "600",
            }}
          >
            Login
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
