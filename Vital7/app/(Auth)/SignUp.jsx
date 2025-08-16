import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { colors } from "../../components/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import InputField, {
  inputConfigs,
  validators,
} from "../../components/common/InputField";
import Modal, { modalConfigs } from "../../components/common/Modal";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { useAuth } from "../../context/AuthContext";

const SignUp = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [modalConfig, setModalConfig] = React.useState({});
  const { signup, isLoading, getDashboardRoute } = useAuth();
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      role: "patient",
    },
  });

  const passwordValue = watch("password");

  const onSubmit = async (data) => {
    try {
      const response = await signup(data);

      // Show success modal first
      setModalConfig({
        ...modalConfigs.success,
        title: "Account Created!",
        message:
          "Your account has been successfully created. Welcome to Vitals 7!",
        primaryButtonText: "Go to Dashboard",
        onPrimaryPress: () => {
          setModalVisible(false);
          // Redirect directly to appropriate dashboard after successful signup
          const dashboardRoute = getDashboardRoute(response.user);
          router.replace(dashboardRoute);
        },
      });
      setModalVisible(true);
    } catch (error) {
      setModalConfig({
        ...modalConfigs.error,
        message:
          error.message ||
          "Failed to create account. Please check your information and try again.",
        onPrimaryPress: () => setModalVisible(false),
      });
      setModalVisible(true);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View
          style={{ paddingHorizontal: 24, paddingTop: 64, paddingBottom: 32 }}
        >
          {/* Header */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 20,
              marginBottom: 48,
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
                marginRight: 48, // Compensate for the icon width to center the text
              }}
            >
              Sign Up
            </Text>
          </View>

          {/* Form Fields */}
          <View style={{ marginBottom: 24 }}>
            {/* Full Name Field */}
            <Controller
              control={control}
              name="fullName"
              rules={{
                required: "Full name is required",
                minLength: {
                  value: 3,
                  message: "Must be at least 3 characters",
                },
                validate: (value) => {
                  const trimmed = value.trim();
                  if (trimmed.split(" ").length < 2) {
                    return "Please enter your full name (first and last name)";
                  }
                  return true;
                },
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <InputField
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Full Name"
                  {...inputConfigs.name}
                  error={errors.fullName?.message}
                  valid={!!value && !errors.fullName}
                />
              )}
            />

            {/* Email Input */}
            <Controller
              control={control}
              name="email"
              rules={{
                required: "Email is required",
                validate: (v) => validators.email(v) || "Invalid email address",
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <InputField
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Email Address"
                  {...inputConfigs.email}
                  error={errors.email?.message}
                  valid={!!value && !errors.email}
                />
              )}
            />

            {/* Phone Input */}
            <Controller
              control={control}
              name="phone"
              rules={{
                required: "Phone number is required",
                validate: (v) => validators.phone(v) || "Invalid phone number",
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <InputField
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Phone Number"
                  {...inputConfigs.phone}
                  error={errors.phone?.message}
                  valid={!!value && !errors.phone}
                />
              )}
            />

            {/* Role Selection */}
            <Controller
              control={control}
              name="role"
              rules={{
                required: "Please select your role",
              }}
              render={({ field: { onChange, value } }) => (
                <View style={{ marginBottom: 16 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "500",
                      color: colors.black,
                      marginBottom: 12,
                    }}
                  >
                    I am a:
                  </Text>
                  <View style={{ flexDirection: "row", gap: 12 }}>
                    <TouchableOpacity
                      style={{
                        flex: 1,
                        paddingVertical: 8,
                        paddingHorizontal: 12,
                        borderRadius: 8,
                        borderWidth: 1.5,
                        borderColor:
                          value === "patient"
                            ? colors.tealDark
                            : colors.gray400,
                        backgroundColor:
                          value === "patient"
                            ? colors.tealDark + "10"
                            : colors.white,
                        alignItems: "center",
                      }}
                      onPress={() => onChange("patient")}
                    >
                      <Ionicons
                        name="person"
                        size={16}
                        color={
                          value === "patient" ? colors.tealDark : colors.gray400
                        }
                        style={{ marginBottom: 4 }}
                      />
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: "600",
                          color:
                            value === "patient"
                              ? colors.tealDark
                              : colors.gray400,
                        }}
                      >
                        Patient
                      </Text>
                      <Text
                        style={{
                          fontSize: 9,
                          color:
                            value === "patient"
                              ? colors.tealDark
                              : colors.gray400,
                          textAlign: "center",
                          marginTop: 1,
                        }}
                      >
                        Looking for healthcare
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={{
                        flex: 1,
                        paddingVertical: 8,
                        paddingHorizontal: 12,
                        borderRadius: 8,
                        borderWidth: 1.5,
                        borderColor:
                          value === "doctor" ? colors.tealDark : colors.gray400,
                        backgroundColor:
                          value === "doctor"
                            ? colors.tealDark + "10"
                            : colors.white,
                        alignItems: "center",
                      }}
                      onPress={() => onChange("doctor")}
                    >
                      <Ionicons
                        name="medical"
                        size={16}
                        color={
                          value === "doctor" ? colors.tealDark : colors.gray400
                        }
                        style={{ marginBottom: 4 }}
                      />
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: "600",
                          color:
                            value === "doctor"
                              ? colors.tealDark
                              : colors.gray400,
                        }}
                      >
                        Doctor
                      </Text>
                      <Text
                        style={{
                          fontSize: 9,
                          color:
                            value === "doctor"
                              ? colors.tealDark
                              : colors.gray400,
                          textAlign: "center",
                          marginTop: 1,
                        }}
                      >
                        Healthcare provider
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {errors.role && (
                    <Text
                      style={{
                        color: colors.red,
                        fontSize: 12,
                        marginTop: 8,
                      }}
                    >
                      {errors.role.message}
                    </Text>
                  )}
                </View>
              )}
            />

            {/* Password Input */}
            <Controller
              control={control}
              name="password"
              rules={{
                required: "Password is required",
                validate: (v) =>
                  validators.strongPassword(v) ||
                  "Password must be at least 8 characters with uppercase, lowercase, and number",
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <InputField
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Password"
                  {...inputConfigs.password}
                  error={errors.password?.message}
                  valid={!!value && !errors.password}
                  onToggleShow={() => setShowPassword((p) => !p)}
                  showPassword={showPassword}
                />
              )}
            />

            {/* Confirm Password Input */}
            <Controller
              control={control}
              name="confirmPassword"
              rules={{
                required: "Please confirm your password",
                validate: (v) =>
                  v === passwordValue || "Passwords do not match",
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <InputField
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Confirm Password"
                  {...inputConfigs.password}
                  error={errors.confirmPassword?.message}
                  valid={!!value && !errors.confirmPassword}
                  onToggleShow={() => setShowConfirmPassword((p) => !p)}
                  showPassword={showConfirmPassword}
                />
              )}
            />
          </View>

          {/* Sign Up Button */}
          <TouchableOpacity
            style={{
              backgroundColor: colors.tealDark,
              borderRadius: 999,
              paddingVertical: 14,
              alignItems: "center",
              marginBottom: 18,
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
              {isLoading ? "Creating Account..." : "Create Account"}
            </Text>
          </TouchableOpacity>

          {/* Login Link */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 24,
            }}
          >
            <Text style={{ color: colors.gray400, fontSize: 15 }}>
              Already have an account?
            </Text>
            <TouchableOpacity onPress={() => router.push("/LoginScreen")}>
              <Text
                style={{
                  color: colors.tealDark,
                  fontWeight: "600",
                  fontSize: 15,
                }}
              >
                {" "}
                Log In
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
};

export default SignUp;
