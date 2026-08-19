import { Stack } from "expo-router";
import { useTheme } from "@/lib/theme";

export default function StudentsLayout() {
  const theme = useTheme();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.foreground,
      }}
    >
      <Stack.Screen name="index" options={{ title: "Alunos" }} />
      <Stack.Screen name="[studentId]/index" options={{ title: "Aluno" }} />
      <Stack.Screen name="[studentId]/plans/new" options={{ title: "Novo treino" }} />
    </Stack>
  );
}
