import { useColorScheme } from "react-native";

const light = {
  background: "#ffffff",
  foreground: "#0f172a",
  surface: "#f8fafc",
  border: "#e2e8f0",
  primary: "#16a34a",
  primaryForeground: "#ffffff",
  danger: "#dc2626",
  muted: "#64748b",
};

const dark = {
  background: "#0f172a",
  foreground: "#f1f5f9",
  surface: "#1e293b",
  border: "#334155",
  primary: "#22c55e",
  primaryForeground: "#0f172a",
  danger: "#f87171",
  muted: "#94a3b8",
};

export function useTheme() {
  const scheme = useColorScheme();
  return scheme === "dark" ? dark : light;
}
