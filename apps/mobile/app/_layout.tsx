import { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "@/lib/auth-context";

function RootNavigator() {
  const { session, role, onboardingCompleted, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const group = segments[0];
    const inAuthGroup = group === "(auth)";

    if (!session) {
      if (!inAuthGroup) router.replace("/login");
      return;
    }

    const onboardingPath = role === "professional" ? "/(trainer)/onboarding" : "/(student)/onboarding";
    const homePath =
      role === "professional" ? "/(trainer)/(tabs)/students" : "/(student)/(tabs)/dashboard";

    if (inAuthGroup) {
      router.replace(onboardingCompleted ? homePath : onboardingPath);
      return;
    }

    if (role === "professional" && group === "(student)") {
      router.replace(homePath);
      return;
    }
    if (role === "student" && group === "(trainer)") {
      router.replace(homePath);
      return;
    }

    const secondSegment = (segments as readonly string[])[1];
    if (onboardingCompleted === false && secondSegment !== "onboarding") {
      router.replace(onboardingPath);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, role, onboardingCompleted, loading, segments]);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(student)" />
      <Stack.Screen name="(trainer)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
