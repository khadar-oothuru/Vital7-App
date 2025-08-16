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
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import authService from "../../api/services/authService";

export default function ForgotPassword() {
  const colors = useTheme();
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [modalConfig, setModalConfig] = React.useState({});
  const [activeTab, setActiveTab] = React.useState("email"); // 'email' or 'phone'

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    mode: "onChange",
    defaultValues: {
      email: "",
      phone: "",
    },
  });

  const watchedEmail = watch("email");
  const watchedPhone = watch("phone");

  const isFormValid =
    activeTab === "email"
      ? validators.email(watchedEmail)
      : validators.phone(watchedPhone);

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const isPhone = activeTab === "phone";
      const contactValue = isPhone ? data.phone : data.email;

      await authService.requestPasswordReset(contactValue, isPhone);

      // Show success modal and navigate to verify code
      setModalConfig({
        ...modalConfigs.success,
        title: "Code Sent!",
        message: `We have sent a verification code to your ${activeTab}`,
        primaryButtonText: "Continue",
        onPrimaryPress: () => {
          setModalVisible(false);
          // Navigate to verification screen with the contact info
          router.push({
            pathname: "/VerifyCode",
            params: {
              contact: contactValue,
              isPhone: isPhone.toString(),
              maskedContact: isPhone
                ? contactValue.replace(/(\d{3})\d{4}(\d{3})/, "$1****$2")
                : contactValue.replace(/(.{3}).*(@.*)/, "$1***$2"),
            },
          });
        },
      });
      setModalVisible(true);
    } catch (error) {
      setModalConfig({
        ...modalConfigs.error,
        message:
          error.message ||
          "Failed to send verification code. Please try again.",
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
              Forgot Your Password?
            </Text>
          </View>

          {/* Description */}
          <Text
            style={{
              fontSize: 16,
              color: colors.gray400,
              textAlign: "center",
              marginBottom: 32,
              lineHeight: 24,
              paddingHorizontal: 8,
            }}
          >
            Enter your email or your phone number, we will send you confirmation
            code
          </Text>

          {/* Tab Switcher */}
          <View
            style={{
              flexDirection: "row",
              backgroundColor: colors.lightGray || "#f1f5f9",
              borderRadius: 12,
              padding: 4,
              marginBottom: 32,
            }}
          >
            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 12,
                alignItems: "center",
                backgroundColor:
                  activeTab === "email" ? colors.white : "transparent",
                borderRadius: 8,
                shadowColor:
                  activeTab === "email" ? colors.black : "transparent",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: activeTab === "email" ? 0.1 : 0,
                shadowRadius: 4,
                elevation: activeTab === "email" ? 2 : 0,
              }}
              onPress={() => setActiveTab("email")}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: activeTab === "email" ? "600" : "500",
                  color:
                    activeTab === "email" ? colors.tealDark : colors.gray400,
                }}
              >
                Email
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 12,
                alignItems: "center",
                backgroundColor:
                  activeTab === "phone" ? colors.white : "transparent",
                borderRadius: 8,
                shadowColor:
                  activeTab === "phone" ? colors.black : "transparent",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: activeTab === "phone" ? 0.1 : 0,
                shadowRadius: 4,
                elevation: activeTab === "phone" ? 2 : 0,
              }}
              onPress={() => setActiveTab("phone")}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: activeTab === "phone" ? "600" : "500",
                  color:
                    activeTab === "phone" ? colors.tealDark : colors.gray400,
                }}
              >
                Phone
              </Text>
            </TouchableOpacity>
          </View>

          {/* Form Fields */}
          <View style={{ marginBottom: 24 }}>
            {activeTab === "email" ? (
              <Controller
                control={control}
                name="email"
                rules={{
                  required: "Email is required",
                  validate: (v) =>
                    validators.email(v) || "Invalid email address",
                }}
                render={({ field: { onChange, value, onBlur } }) => (
                  <InputField
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Enter your email"
                    {...inputConfigs.email}
                    error={errors.email?.message}
                    valid={!!value && !errors.email}
                  />
                )}
              />
            ) : (
              <Controller
                control={control}
                name="phone"
                rules={{
                  required: "Phone number is required",
                  validate: (v) =>
                    validators.phone(v) || "Invalid phone number",
                }}
                render={({ field: { onChange, value, onBlur } }) => (
                  <InputField
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Enter your phone number"
                    {...inputConfigs.phone}
                    error={errors.phone?.message}
                    valid={!!value && !errors.phone}
                  />
                )}
              />
            )}
          </View>

          {/* Reset Password Button */}
          <TouchableOpacity
            style={{
              backgroundColor: colors.tealDark,
              borderRadius: 999,
              paddingVertical: 14,
              alignItems: "center",
              marginBottom: 18,
              opacity: isFormValid && !isLoading ? 1 : 0.6,
              flexDirection: "row",
              justifyContent: "center",
            }}
            onPress={handleSubmit(onSubmit)}
            disabled={!isFormValid || isLoading}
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
              {isLoading ? "Sending..." : "Reset Password"}
            </Text>
          </TouchableOpacity>

          {/* Back to Login */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginTop: 16,
            }}
          >
            <Text style={{ color: colors.gray400, fontSize: 15 }}>
              Remember password?{" "}
            </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text
                style={{
                  color: colors.tealDark,
                  fontWeight: "600",
                  fontSize: 15,
                }}
              >
                Login
              </Text>
            </TouchableOpacity>
          </View>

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
