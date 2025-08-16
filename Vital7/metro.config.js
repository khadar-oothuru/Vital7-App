const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Add resolver for better file resolution
config.resolver = {
  ...config.resolver,
  alias: {
    "@": "./",
  },
  // Add better extension resolution
  sourceExts: [...config.resolver.sourceExts, "mjs", "cjs"],
};

module.exports = withNativeWind(config, {
  input: "./global.css",
  // Add configuration to prevent anonymous file issues
  inlineRem: 16,
});
