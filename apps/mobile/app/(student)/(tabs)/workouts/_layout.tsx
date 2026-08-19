import { Stack } from "expo-router";
import { useTheme } from "@/lib/theme";

export default function WorkoutsLayout() {
  const theme = useTheme();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.foreground,
      }}
    >
      <Stack.Screen name="index" options={{ title: "Meus treinos" }} />
      <Stack.Screen name="[planId]/index" options={{ title: "Treino" }} />
      <Stack.Screen name="[planId]/session/[dayId]" options={{ title: "Sessão" }} />
    </Stack>
  );
}
