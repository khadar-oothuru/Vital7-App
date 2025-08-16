import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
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
import { useAuth } from "../../context/AuthContext";
import {
  useGoogleAuth,
  useFacebookAuth,
  extractGoogleUserInfo,
  extractFacebookUserInfo,
  handleSocialAuthResponse,
} from "../../utils/socialAuth";

export default function LoginScreen() {
  const colors = useTheme();
  const router = useRouter();
  const { login, googleAuth, facebookAuth, isLoading, getDashboardRoute } =
    useAuth();
  const [showPassword, setShowPassword] = React.useState(false);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [modalConfig, setModalConfig] = React.useState({});

  // Social auth hooks
  const {
    request: googleRequest,
    response: googleResponse,
    promptAsync: promptGoogleAsync,
  } = useGoogleAuth();
  const {
    request: facebookRequest,
    response: facebookResponse,
    promptAsync: promptFacebookAsync,
  } = useFacebookAuth();
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      const response = await login(data.email, data.password);

      // Show success modal first
      setModalConfig({
        ...modalConfigs.success,
        title: "Welcome Back!",
        message: "You have successfully logged into your account",
        primaryButtonText: "Go to Dashboard",
        onPrimaryPress: () => {
          setModalVisible(false);
          // Redirect to appropriate dashboard based on user role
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
          "Failed to login. Please check your credentials and try again.",
        onPrimaryPress: () => setModalVisible(false),
      });
      setModalVisible(true);
    }
  };

  // Handle Google authentication response
  React.useEffect(() => {
    if (googleResponse) {
      handleGoogleAuth();
    }
  }, [googleResponse]);

  // Handle Facebook authentication response
  React.useEffect(() => {
    if (facebookResponse) {
      handleFacebookAuth();
    }
  }, [facebookResponse]);

  const handleGoogleAuth = async () => {
    try {
      const result = await handleSocialAuthResponse(
        googleResponse,
        "Google",
        extractGoogleUserInfo
      );

      if (result.success) {
        const response = await googleAuth(result.accessToken, result.userInfo);

        // Show success modal for Google auth
        setModalConfig({
          ...modalConfigs.success,
          title: "Welcome!",
          message: "You have successfully logged in with Google",
          primaryButtonText: "Go to Dashboard",
          onPrimaryPress: () => {
            setModalVisible(false);
            const dashboardRoute = getDashboardRoute(response.user);
            router.replace(dashboardRoute);
          },
        });
        setModalVisible(true);
      } else {
        setModalConfig({
          ...modalConfigs.error,
          message: result.error || "Google authentication failed",
          onPrimaryPress: () => setModalVisible(false),
        });
        setModalVisible(true);
      }
    } catch (error) {
      setModalConfig({
        ...modalConfigs.error,
        message:
          error.message || "Google authentication failed. Please try again.",
        onPrimaryPress: () => setModalVisible(false),
      });
      setModalVisible(true);
    }
  };

  const handleFacebookAuth = async () => {
    try {
      const result = await handleSocialAuthResponse(
        facebookResponse,
        "Facebook",
        extractFacebookUserInfo
      );

      if (result.success) {
        const response = await facebookAuth(
          result.accessToken,
          result.userInfo
        );

        // Show success modal for Facebook auth
        setModalConfig({
          ...modalConfigs.success,
          title: "Welcome!",
          message: "You have successfully logged in with Facebook",
          primaryButtonText: "Go to Dashboard",
          onPrimaryPress: () => {
            setModalVisible(false);
            const dashboardRoute = getDashboardRoute(response.user);
            router.replace(dashboardRoute);
          },
        });
        setModalVisible(true);
      } else {
        setModalConfig({
          ...modalConfigs.error,
          message: result.error || "Facebook authentication failed",
          onPrimaryPress: () => setModalVisible(false),
        });
        setModalVisible(true);
      }
    } catch (error) {
      setModalConfig({
        ...modalConfigs.error,
        message:
          error.message || "Facebook authentication failed. Please try again.",
        onPrimaryPress: () => setModalVisible(false),
      });
      setModalVisible(true);
    }
  };

  const handleGoogleLogin = () => {
    promptGoogleAsync();
  };

  const handleFacebookLogin = () => {
    promptFacebookAsync();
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
              Login
            </Text>
          </View>
          <View style={{ marginBottom: 24 }}>
            {/* Email Input with react-hook-form */}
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
                  placeholder="Enter your email"
                  {...inputConfigs.email}
                  error={errors.email?.message}
                  valid={!!value && !errors.email}
                />
              )}
            />
            {/* Gap between inputs */}
            <View style={{ height: 18 }} />
            {/* Password Input with react-hook-form */}
            <Controller
              control={control}
              name="password"
              rules={{
                required: "Password is required",
                validate: (v) =>
                  validators.password(v) ||
                  "Password must be at least 6 characters",
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <InputField
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Enter your password"
                  {...inputConfigs.password}
                  error={errors.password?.message}
                  onToggleShow={() => setShowPassword((p) => !p)}
                  showPassword={showPassword}
                />
              )}
            />
            {/* Forgot Password */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "flex-end",
                alignItems: "center",
                marginBottom: 0,
              }}
            >
              <TouchableOpacity onPress={() => router.push("/ForgotPassword")}>
                <Text
                  style={{
                    color: colors.tealDark,
                    fontWeight: "500",
                    fontSize: 14,
                  }}
                >
                  Forgot Password?
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          {/* Login Button */}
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
              {isLoading ? "Logging in..." : "Login"}
            </Text>
          </TouchableOpacity>
          {/* Sign Up Link */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 24,
            }}
          >
            <Text style={{ color: colors.gray400, fontSize: 15 }}>
              Don’t have an account?{" "}
            </Text>
            <TouchableOpacity onPress={() => router.push("/SignUp")}>
              <Text
                style={{
                  color: colors.tealDark,
                  fontWeight: "600",
                  fontSize: 15,
                }}
              >
                Sign Up
              </Text>
            </TouchableOpacity>
          </View>
          {/* Divider */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 24,
            }}
          >
            <View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: colors.gray400,
                marginHorizontal: 8,
              }}
            />
            <Text
              style={{ color: colors.gray400, fontWeight: "500", fontSize: 15 }}
            >
              OR
            </Text>
            <View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: colors.gray400,
                marginHorizontal: 8,
              }}
            />
          </View>
          {/* Social Buttons */}
          <TouchableOpacity
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1.5,
              borderColor: colors.gray400,
              borderRadius: 999,
              paddingVertical: 14,
              paddingHorizontal: 20,
              marginBottom: 16,
              backgroundColor: colors.white,
              opacity: isLoading ? 0.6 : 1,
              minHeight: 52,
            }}
            onPress={handleGoogleLogin}
            disabled={isLoading || !googleRequest}
          >
            <Image
              source={require("../../assets/images/google.png")}
              style={{
                width: 22,
                height: 22,
                marginRight: 12,
                resizeMode: "contain",
              }}
            />
            <Text
              style={{
                color: colors.black,
                fontSize: 16,
                fontWeight: "500",
                textAlign: "center",
                flex: 1,
              }}
            >
              Continue with Google
            </Text>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.gray400}
              style={{ marginLeft: 8 }}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1.5,
              borderColor: colors.gray400,
              borderRadius: 999,
              paddingVertical: 14,
              paddingHorizontal: 20,
              marginBottom: 0,
              backgroundColor: colors.white,
              opacity: isLoading ? 0.6 : 1,
              minHeight: 52,
            }}
            onPress={handleFacebookLogin}
            disabled={isLoading || !facebookRequest}
          >
            <Image
              source={require("../../assets/images/fb.png")}
              style={{
                width: 22,
                height: 22,
                marginRight: 12,
                resizeMode: "contain",
              }}
            />
            <Text
              style={{
                color: colors.black,
                fontSize: 16,
                fontWeight: "500",
                textAlign: "center",
                flex: 1,
              }}
            >
              Continue with Facebook
            </Text>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.gray400}
              style={{ marginLeft: 8 }}
            />
          </TouchableOpacity>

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
