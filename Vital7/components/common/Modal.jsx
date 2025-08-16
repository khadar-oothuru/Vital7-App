import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal as RNModal,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PropTypes from "prop-types";
import { useTheme } from "../theme/ThemeContext";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const Modal = ({
  // Visibility props
  visible = false,
  onClose,

  // Content props
  title = "",
  message = "",
  children,

  // Icon props
  showIcon = true,
  iconName = "checkmark",
  iconColor,
  iconSize = 48,

  // Button props
  primaryButtonText = "Continue",
  onPrimaryPress,
  showSecondaryButton = false,
  secondaryButtonText = "Cancel",
  onSecondaryPress,

  // Style props
  modalWidth = screenWidth * 0.85,
  backgroundColor,
  overlayOpacity = 0.5,

  // Behavior props
  closeOnBackdropPress = true,
  animationType = "fade", // "fade", "slide", "none"

  // Custom styles
  containerStyle = {},
  titleStyle = {},
  messageStyle = {},
  buttonStyle = {},

  // Accessibility
  testID,
}) => {
  const colors = useTheme();
  const [fadeAnim] = React.useState(new Animated.Value(0));
  const [scaleAnim] = React.useState(new Animated.Value(0.8));

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleBackdropPress = () => {
    if (closeOnBackdropPress && onClose) {
      onClose();
    }
  };

  const handlePrimaryPress = () => {
    if (onPrimaryPress) {
      onPrimaryPress();
    } else if (onClose) {
      onClose();
    }
  };

  const handleSecondaryPress = () => {
    if (onSecondaryPress) {
      onSecondaryPress();
    } else if (onClose) {
      onClose();
    }
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      testID={testID}
    >
      <TouchableWithoutFeedback onPress={handleBackdropPress}>
        <Animated.View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 16,
            paddingVertical: 32,
            backgroundColor: `rgba(0, 0, 0, ${overlayOpacity})`,
            opacity: fadeAnim,
          }}
        >
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                {
                  width: modalWidth,
                  maxWidth: screenWidth * 0.9,
                  maxHeight: screenHeight * 0.8,
                  backgroundColor: backgroundColor || colors.white,
                  borderRadius: 24,
                  padding: 32,
                  transform: [{ scale: scaleAnim }],
                  shadowColor: colors.shadow || "#000",
                  shadowOffset: { width: 0, height: 10 },
                  shadowOpacity: 0.25,
                  shadowRadius: 20,
                  elevation: 10,
                  alignSelf: "center",
                },
                containerStyle,
              ]}
            >
              {/* Icon Section */}
              {showIcon && (
                <View style={{ alignItems: "center", marginBottom: 24 }}>
                  <View
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: 40,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: colors.lightTeal || "#e6fffa",
                    }}
                  >
                    <Ionicons
                      name={iconName}
                      size={iconSize}
                      color={iconColor || colors.primary}
                    />
                  </View>
                </View>
              )}

              {/* Title */}
              {title ? (
                <Text
                  style={[
                    {
                      fontSize: 24,
                      fontWeight: "bold",
                      textAlign: "center",
                      marginBottom: 12,
                      color: colors.black || "#000",
                    },
                    titleStyle,
                  ]}
                >
                  {title}
                </Text>
              ) : null}

              {/* Message */}
              {message ? (
                <Text
                  style={[
                    {
                      fontSize: 16,
                      textAlign: "center",
                      marginBottom: 32,
                      lineHeight: 24,
                      color: colors.gray400 || "#6b7280",
                    },
                    messageStyle,
                  ]}
                >
                  {message}
                </Text>
              ) : null}

              {/* Custom Children Content */}
              {children && <View style={{ marginBottom: 24 }}>{children}</View>}

              {/* Buttons */}
              <View style={{ gap: 12 }}>
                {/* Primary Button */}
                <TouchableOpacity
                  style={[
                    {
                      paddingVertical: 16,
                      paddingHorizontal: 24,
                      borderRadius: 16,
                      alignItems: "center",
                      backgroundColor: colors.primary || "#16a085",
                    },
                    buttonStyle,
                  ]}
                  onPress={handlePrimaryPress}
                  activeOpacity={0.8}
                >
                  <Text
                    style={{
                      color: "#ffffff",
                      fontSize: 18,
                      fontWeight: "600",
                    }}
                  >
                    {primaryButtonText}
                  </Text>
                </TouchableOpacity>

                {/* Secondary Button */}
                {showSecondaryButton && (
                  <TouchableOpacity
                    style={{
                      paddingVertical: 16,
                      paddingHorizontal: 24,
                      borderRadius: 16,
                      alignItems: "center",
                      borderWidth: 2,
                      borderColor: colors.gray400 || "#9ca3af",
                      backgroundColor: colors.white || "#ffffff",
                    }}
                    onPress={handleSecondaryPress}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: "600",
                        color: colors.gray400 || "#9ca3af",
                      }}
                    >
                      {secondaryButtonText}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </RNModal>
  );
};

Modal.propTypes = {
  // Visibility props
  visible: PropTypes.bool,
  onClose: PropTypes.func,

  // Content props
  title: PropTypes.string,
  message: PropTypes.string,
  children: PropTypes.node,

  // Icon props
  showIcon: PropTypes.bool,
  iconName: PropTypes.string,
  iconColor: PropTypes.string,
  iconSize: PropTypes.number,

  // Button props
  primaryButtonText: PropTypes.string,
  onPrimaryPress: PropTypes.func,
  showSecondaryButton: PropTypes.bool,
  secondaryButtonText: PropTypes.string,
  onSecondaryPress: PropTypes.func,

  // Style props
  modalWidth: PropTypes.number,
  backgroundColor: PropTypes.string,
  overlayOpacity: PropTypes.number,

  // Behavior props
  closeOnBackdropPress: PropTypes.bool,
  animationType: PropTypes.string,

  // Custom styles
  containerStyle: PropTypes.object,
  titleStyle: PropTypes.object,
  messageStyle: PropTypes.object,
  buttonStyle: PropTypes.object,

  // Accessibility
  testID: PropTypes.string,
};

export default Modal;

// Export some common modal configurations for consistency
export const modalConfigs = {
  success: {
    iconName: "checkmark",
    iconColor: "#16a085",
    title: "Success!",
    primaryButtonText: "Continue",
  },

  error: {
    iconName: "close",
    iconColor: "#ef4444",
    title: "Error",
    primaryButtonText: "Try Again",
  },

  warning: {
    iconName: "warning",
    iconColor: "#f59e0b",
    title: "Warning",
    primaryButtonText: "OK",
  },

  info: {
    iconName: "information",
    iconColor: "#3b82f6",
    title: "Information",
    primaryButtonText: "Got it",
  },

  confirmation: {
    iconName: "help",
    iconColor: "#6b7280",
    title: "Confirm Action",
    primaryButtonText: "Confirm",
    showSecondaryButton: true,
    secondaryButtonText: "Cancel",
  },

  welcome: {
    iconName: "checkmark",
    iconColor: "#16a085",
    title: "Yeay! Welcome Back",
    message: "Once again you login successfully into medidoc app",
    primaryButtonText: "Go to home",
  },
};
