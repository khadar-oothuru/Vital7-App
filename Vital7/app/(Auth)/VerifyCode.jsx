import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TextInput,
} from "react-native";
import { useTheme } from "../../components/theme/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import Modal, { modalConfigs } from "../../components/common/Modal";
import { useRouter, useLocalSearchParams } from "expo-router";
import authService from "../../api/services/authService";

export default function VerifyCode() {
  const colors = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();

  const [otpCode, setOtpCode] = React.useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [modalConfig, setModalConfig] = React.useState({});
  const [timeLeft, setTimeLeft] = React.useState(300); // 5 minutes countdown
  const [canResend, setCanResend] = React.useState(false);

  const otpRefs = React.useRef([]);

  const contact = params.contact || "";
  const isPhone = params.isPhone === "true";
  const maskedContact = params.maskedContact || contact;

  // Countdown timer
  React.useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleOtpChange = (value, index) => {
    // Only allow numeric input
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otpCode];
    newOtp[index] = value;
    setOtpCode(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === "Backspace" && !otpCode[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const isOtpComplete = otpCode.every((digit) => digit !== "");
  const otpString = otpCode.join("");

  const handleVerify = async () => {
    if (!isOtpComplete) return;

    try {
      setIsLoading(true);
      await authService.verifyOTP(contact, otpString, isPhone);

      // Show success modal and navigate to new password screen
      setModalConfig({
        ...modalConfigs.success,
        title: "Verified!",
        message: "Code verified successfully",
        primaryButtonText: "Continue",
        onPrimaryPress: () => {
          setModalVisible(false);
          router.push({
            pathname: "/NewPassword",
            params: {
              contact,
              isPhone: isPhone.toString(),
              otpCode: otpString,
            },
          });
        },
      });
      setModalVisible(true);
    } catch (error) {
      setModalConfig({
        ...modalConfigs.error,
        message:
          error.message || "Invalid verification code. Please try again.",
        onPrimaryPress: () => setModalVisible(false),
      });
      setModalVisible(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    try {
      setIsLoading(true);
      await authService.requestPasswordReset(contact, isPhone);

      // Reset timer
      setTimeLeft(300);
      setCanResend(false);

      // Clear current OTP
      setOtpCode(["", "", "", "", "", ""]);
      otpRefs.current[0]?.focus();

      setModalConfig({
        ...modalConfigs.success,
        title: "Code Sent!",
        message: "A new verification code has been sent",
        primaryButtonText: "OK",
        onPrimaryPress: () => setModalVisible(false),
      });
      setModalVisible(true);
    } catch (error) {
      setModalConfig({
        ...modalConfigs.error,
        message: error.message || "Failed to resend code. Please try again.",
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
              Enter Verification Code
            </Text>
          </View>

          {/* Description */}
          <Text
            style={{
              fontSize: 16,
              color: colors.gray400,
              textAlign: "center",
              marginBottom: 8,
              lineHeight: 24,
              paddingHorizontal: 8,
            }}
          >
            Enter code that we have sent to your
          </Text>
          <Text
            style={{
              fontSize: 16,
              color: colors.black,
              textAlign: "center",
              fontWeight: "600",
              marginBottom: 48,
            }}
          >
            {isPhone ? "number " : "email "}
            {maskedContact}
          </Text>

          {/* OTP Input Fields */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 32,
              paddingHorizontal: 16,
            }}
          >
            {otpCode.map((digit, index) => (
              <TextInput
                key={`otp-${index}`}
                ref={(ref) => {
                  if (ref) otpRefs.current[index] = ref;
                }}
                style={{
                  width: 48,
                  height: 56,
                  borderWidth: 2,
                  borderColor: digit
                    ? colors.tealDark
                    : colors.gray300 || "#e2e8f0",
                  borderRadius: 12,
                  textAlign: "center",
                  fontSize: 24,
                  fontWeight: "bold",
                  color: colors.black,
                  backgroundColor: digit
                    ? colors.lightTeal || "#f0fdf4"
                    : colors.white,
                }}
                value={digit}
                onChangeText={(value) => handleOtpChange(value, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="numeric"
                maxLength={1}
                selectTextOnFocus
              />
            ))}
          </View>

          {/* Verify Button */}
          <TouchableOpacity
            style={{
              backgroundColor: colors.tealDark,
              borderRadius: 999,
              paddingVertical: 14,
              alignItems: "center",
              marginBottom: 24,
              opacity: isOtpComplete && !isLoading ? 1 : 0.6,
              flexDirection: "row",
              justifyContent: "center",
            }}
            onPress={handleVerify}
            disabled={!isOtpComplete || isLoading}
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
              {isLoading ? "Verifying..." : "Verify"}
            </Text>
          </TouchableOpacity>

          {/* Resend Section */}
          <View style={{ alignItems: "center" }}>
            {!canResend ? (
              <Text
                style={{ color: colors.gray400, fontSize: 14, marginBottom: 8 }}
              >
                Resend code in {formatTime(timeLeft)}
              </Text>
            ) : null}

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={{ color: colors.gray400, fontSize: 15 }}>
                Didn't receive the code?{" "}
              </Text>
              <TouchableOpacity
                onPress={handleResend}
                disabled={!canResend || isLoading}
              >
                <Text
                  style={{
                    color:
                      canResend && !isLoading
                        ? colors.tealDark
                        : colors.gray400,
                    fontWeight: "600",
                    fontSize: 15,
                  }}
                >
                  Resend
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Number Pad (iOS style) */}
          <View
            style={{
              marginTop: 40,
              paddingHorizontal: 40,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-between",
              }}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((num, index) => (
                <TouchableOpacity
                  key={`numpad-${index}-${num}`}
                  style={{
                    width: "30%",
                    aspectRatio: 1,
                    justifyContent: "center",
                    alignItems: "center",
                    marginBottom: 16,
                  }}
                  onPress={() => {
                    if (num === "⌫") {
                      // Handle backspace
                      const currentIndex = otpCode.findIndex(
                        (digit) => digit === ""
                      );
                      const targetIndex =
                        currentIndex === -1 ? 5 : Math.max(0, currentIndex - 1);
                      const newOtp = [...otpCode];
                      newOtp[targetIndex] = "";
                      setOtpCode(newOtp);
                      otpRefs.current[targetIndex]?.focus();
                    } else if (num !== "") {
                      // Handle number input
                      const currentIndex = otpCode.findIndex(
                        (digit) => digit === ""
                      );
                      if (currentIndex !== -1) {
                        handleOtpChange(num.toString(), currentIndex);
                      }
                    }
                  }}
                  disabled={num === ""}
                >
                  {num !== "" && (
                    <Text
                      style={{
                        fontSize: 24,
                        fontWeight: "400",
                        color: colors.black,
                      }}
                    >
                      {num}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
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
