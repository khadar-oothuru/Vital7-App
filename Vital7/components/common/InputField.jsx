import React from "react";
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "../theme/ThemeContext";

// More comprehensive and modular InputField component for reuse across the app
const InputField = ({
  // Basic props
  value = "",
  onChangeText,
  placeholder = "",

  // Icon props
  iconName,
  iconType = "MaterialCommunityIcons",
  rightIcon,
  onRightIconPress,

  // Validation props
  error = "",
  valid = false,

  // Password props
  secureTextEntry = false,
  showToggle = false,
  onToggleShow,
  showPassword = false,

  // Input behavior props
  keyboardType = "default",
  autoCapitalize,
  editable = true,
  multiline = false,
  numberOfLines = 1,
  maxLength,
  autoComplete = "off",
  returnKeyType = "done",
  onSubmitEditing,
  blurOnSubmit = true,

  // Event props
  onFocus,
  onBlur,

  // Style props
  style = {},
  inputStyle = {},
  errorStyle = {},
  containerHeight,

  // Accessibility
  testID,
  accessibilityLabel,
  accessibilityHint,
}) => {
  const colors = useTheme();
  const IconComponent =
    iconType === "Ionicons" ? Ionicons : MaterialCommunityIcons;

  // Styles using theme
  const styles = StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1.5,
      borderRadius: 16,
      paddingHorizontal: 16,
      marginBottom: 12,
      backgroundColor: error
        ? "#fef2f2"
        : valid && value.length > 0
        ? "#f0fdf4"
        : "#f8fafc",
      minHeight: 60,
      borderColor: error
        ? "#ef4444"
        : valid && value.length > 0
        ? "#22c55e"
        : value.length > 0
        ? colors.tealDark
        : "#e2e8f0",
      height: containerHeight
        ? containerHeight
        : multiline
        ? Math.max(60, numberOfLines * 24 + 36)
        : 58,
      shadowColor: error ? "#ef4444" : colors.tealDark,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: error ? 0.1 : 0.08,
      shadowRadius: 8,
      elevation: 3,
      // Focus state enhancement
      ...(value.length > 0 && {
        borderWidth: 2,
        shadowOpacity: 0.12,
        shadowRadius: 10,
      }),
    },
    leftIcon: {
      marginRight: 12,
    },
    textInput: {
      flex: 1,
      fontSize: 16,
      fontWeight: "500",
      color: colors.black,
      paddingVertical: 10,
      paddingHorizontal: 8,
      backgroundColor: "transparent",
      outlineStyle: "none",
      textAlignVertical: "center",
      lineHeight: 22,
    },
    multilineInput: {
      paddingVertical: 14,
      textAlignVertical: "top",
      lineHeight: 24,
    },
    rightIconsContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    iconButton: {
      padding: 6,
      borderRadius: 8,
      backgroundColor: "rgba(0,0,0,0.05)",
    },
    errorContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginLeft: 6,
      marginBottom: 4,
      marginTop: -8,
    },
    errorText: {
      color: "#ef4444",
      fontSize: 13,
      fontWeight: "500",
    },
  });

  return (
    <>
      <View style={styles.container}>
        {/* Left Icon */}
        {iconName && (
          <IconComponent
            name={iconName}
            size={20}
            color={
              error
                ? "#ef4444"
                : valid && value.length > 0
                ? "#22c55e"
                : value.length > 0
                ? colors.tealDark
                : "#64748b"
            }
            style={styles.leftIcon}
          />
        )}

        {/* Text Input */}
        <TextInput
          style={[
            styles.textInput,
            multiline && styles.multilineInput,
            inputStyle,
          ]}
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          value={value}
          onChangeText={onChangeText}
          autoCapitalize={
            autoCapitalize
              ? autoCapitalize
              : keyboardType === "email-address"
              ? "none"
              : "sentences"
          }
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry && !showPassword}
          editable={editable}
          multiline={multiline}
          numberOfLines={multiline ? numberOfLines : 1}
          maxLength={maxLength}
          onFocus={onFocus}
          onBlur={onBlur}
          testID={testID}
          autoComplete={autoComplete}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
          selectionColor={colors.tealDark}
        />

        {/* Right Side Icons */}
        <View style={styles.rightIconsContainer}>
          {/* Password Toggle */}
          {showToggle && (
            <TouchableOpacity
              onPress={onToggleShow}
              style={styles.iconButton}
              accessibilityLabel={
                showPassword ? "Hide password" : "Show password"
              }
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={18}
                color={value.length > 0 ? colors.tealDark : "#64748b"}
              />
            </TouchableOpacity>
          )}

          {/* Valid Checkmark */}
          {value.length > 0 && valid && !error && !showToggle && !rightIcon && (
            <Ionicons name="checkmark-circle" size={18} color="#22c55e" />
          )}

          {/* Custom Right Icon */}
          {rightIcon && (
            <TouchableOpacity
              onPress={onRightIconPress}
              style={styles.iconButton}
            >
              {rightIcon}
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Error Message */}
      {error ? (
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, errorStyle]}>*{error}</Text>
        </View>
      ) : null}
    </>
  );
};

// (Removed duplicate global styles. All styles are now inside the component and use the theme context.)

export default InputField;

// Export some common validation functions for reuse
export const validators = {
  email: (email) => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
  },

  password: (password, minLength = 6) => {
    return password.length >= minLength;
  },

  strongPassword: (password) => {
    // At least 8 characters, one uppercase, one lowercase, one number
    const strongPattern =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return strongPattern.test(password);
  },

  phone: (phone) => {
    // Basic phone number validation (can be customized)
    const phonePattern = /^\+?[\d\s\-()]{10,}$/;
    return phonePattern.test(phone);
  },

  required: (value) => {
    return value && value.trim().length > 0;
  },

  minLength: (value, length) => {
    return value && value.length >= length;
  },

  maxLength: (value, length) => {
    return !value || value.length <= length;
  },
};

// Export some common input configurations for consistency
export const inputConfigs = {
  email: {
    keyboardType: "email-address",
    autoCapitalize: "none",
    autoComplete: "email",
    iconName: "email-outline",
    iconType: "MaterialCommunityIcons",
  },

  password: {
    secureTextEntry: true,
    showToggle: true,
    iconName: "lock-outline",
    iconType: "MaterialCommunityIcons",
    autoCapitalize: "none",
  },

  phone: {
    keyboardType: "phone-pad",
    iconName: "phone-outline",
    iconType: "MaterialCommunityIcons",
    autoComplete: "tel",
  },

  name: {
    autoCapitalize: "words",
    iconName: "account-outline",
    iconType: "MaterialCommunityIcons",
    autoComplete: "name",
  },

  search: {
    iconName: "search",
    iconType: "Ionicons",
    returnKeyType: "search",
  },

  multiline: {
    multiline: true,
    numberOfLines: 4,
    iconName: "text-outline",
    iconType: "MaterialCommunityIcons",
    returnKeyType: "default",
    blurOnSubmit: false,
  },
};
