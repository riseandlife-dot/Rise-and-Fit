import { Stack } from "expo-router";
import { useTheme } from "@/lib/theme";

export default function MeasurementsLayout() {
  const theme = useTheme();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.foreground,
      }}
    >
      <Stack.Screen name="index" options={{ title: "Medições" }} />
      <Stack.Screen name="new" options={{ title: "Nova medição", presentation: "modal" }} />
    </Stack>
  );
}
