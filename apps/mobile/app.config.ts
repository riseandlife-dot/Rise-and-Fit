import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Rise and Life",
  slug: "rising-life",
  scheme: "risinglife",
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  ios: { supportsTablet: true, bundleIdentifier: "app.risinglife.mobile" },
  android: { package: "app.risinglife.mobile" },
  plugins: ["expo-router"],
  extra: {
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  },
};

export default config;
