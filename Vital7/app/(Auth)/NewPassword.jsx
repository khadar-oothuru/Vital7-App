import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from "react-native";
import { useTheme } from "../../components/theme/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import InputField, {
  inputConfigs,
  validators,
} from "../../components/common/InputField";
import Modal, { modalConfigs } from "../../components/common/Modal";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import authService from "../../api/services/authService";

export default function NewPassword() {
  const colors = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();

  const [isLoading, setIsLoading] = React.useState(false);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [modalConfig, setModalConfig] = React.useState({});
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const contact = params.contact || "";
  const isPhone = params.isPhone === "true";
  const otpCode = params.otpCode || "";

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
  } = useForm({
    mode: "onChange",
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const password = watch("password");
  const confirmPassword = watch("confirmPassword");

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);

      await authService.confirmPasswordReset(
        contact,
        otpCode,
        data.password,
        data.confirmPassword,
        isPhone
      );

      // Navigate to success screen
      router.replace("/PasswordResetSuccess");
    } catch (error) {
      setModalConfig({
        ...modalConfigs.error,
        message: error.message || "Failed to reset password. Please try again.",
        onPrimaryPress: () => setModalVisible(false),
      });
      setModalVisible(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (!colors) return null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View
          style={{
            flex: 1,
            paddingHorizontal: 24,
            paddingTop: 64,
          }}
        >
          {/* Header */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 20,
              marginBottom: 32,
              paddingHorizontal: 8,
            }}
          >
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                paddingRight: 16,
              }}
            >
              <Ionicons name="chevron-back" size={32} color={colors.black} />
            </TouchableOpacity>
            <Text
              style={{
                fontSize: 28,
                fontWeight: "bold",
                color: colors.black,
                flex: 1,
                textAlign: "center",
                marginRight: 48,
              }}
            >
              Create New Password
            </Text>
          </View>

          {/* Description */}
          <Text
            style={{
              fontSize: 16,
              color: colors.gray400,
              textAlign: "center",
              marginBottom: 48,
              lineHeight: 24,
              paddingHorizontal: 8,
            }}
          >
            Create your new password to login
          </Text>

          {/* Success Icon and Message */}
          <View style={{ alignItems: "center", marginBottom: 32 }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: colors.lightTeal || "#e6fffa",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <Ionicons name="checkmark" size={40} color={colors.tealDark} />
            </View>
          </View>

          {/* Form Fields */}
          <View style={{ marginBottom: 24 }}>
            {/* Password Input */}
            <Controller
              control={control}
              name="password"
              rules={{
                required: "Password is required",
                validate: (v) =>
                  validators.password(v, 8) ||
                  "Password must be at least 8 characters",
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <InputField
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Enter new password"
                  {...inputConfigs.password}
                  error={errors.password?.message}
                  valid={!!value && !errors.password}
                  onToggleShow={() => setShowPassword((p) => !p)}
                  showPassword={showPassword}
                />
              )}
            />

            {/* Gap between inputs */}
            <View style={{ height: 18 }} />

            {/* Confirm Password Input */}
            <Controller
              control={control}
              name="confirmPassword"
              rules={{
                required: "Please confirm your password",
                validate: (v) => v === password || "Passwords do not match",
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <InputField
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Confirm password"
                  {...inputConfigs.password}
                  iconName="lock-check-outline"
                  error={errors.confirmPassword?.message}
                  valid={
                    !!value && !errors.confirmPassword && value === password
                  }
                  onToggleShow={() => setShowConfirmPassword((p) => !p)}
                  showPassword={showConfirmPassword}
                />
              )}
            />
          </View>

          {/* Create Password Button */}
          <TouchableOpacity
            style={{
              backgroundColor: colors.tealDark,
              borderRadius: 999,
              paddingVertical: 14,
              alignItems: "center",
              marginBottom: 32,
              opacity: isValid && !isLoading ? 1 : 0.6,
              flexDirection: "row",
              justifyContent: "center",
            }}
            onPress={handleSubmit(onSubmit)}
            disabled={!isValid || isLoading}
          >
            {isLoading && (
              <ActivityIndicator
                size="small"
                color={colors.white}
                style={{ marginRight: 8 }}
              />
            )}
            <Text
              style={{ color: colors.white, fontSize: 18, fontWeight: "600" }}
            >
              {isLoading ? "Creating..." : "Create Password"}
            </Text>
          </TouchableOpacity>

          {/* Success Content with Checkmark (styled like the image) */}
          {Boolean(
            isValid &&
              password &&
              confirmPassword &&
              password === confirmPassword
          ) && (
            <View style={{ alignItems: "center", marginTop: 32 }}>
              <View
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: 60,
                  backgroundColor: colors.lightTeal || "#e6fffa",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 24,
                }}
              >
                <Ionicons name="checkmark" size={60} color={colors.tealDark} />
              </View>
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: "bold",
                  color: colors.black,
                  marginBottom: 8,
                }}
              >
                Success
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  color: colors.gray400,
                  textAlign: "center",
                  lineHeight: 24,
                  paddingHorizontal: 24,
                }}
              >
                You have successfully reset your password.
              </Text>
            </View>
          )}

          {/* Modal for success/error messages */}
          <Modal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            {...modalConfig}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
