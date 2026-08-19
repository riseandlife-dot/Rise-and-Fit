import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="signup-student" />
      <Stack.Screen name="signup-professional" />
      <Stack.Screen name="confirm-email" />
    </Stack>
  );
}
