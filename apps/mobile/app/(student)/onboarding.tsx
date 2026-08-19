import { useState } from "react";
import { useRouter } from "expo-router";
import { SafeAreaView, ScrollView, Text } from "react-native";
import { studentOnboardingSchema } from "@rising-life/types";
import { updateMyStudentProfile } from "@rising-life/data";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme";
import { TextField } from "@/components/TextField";
import { PrimaryButton } from "@/components/PrimaryButton";

export default function StudentOnboardingScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [heightCm, setHeightCm] = useState("");
  const [startingWeightKg, setStartingWeightKg] = useState("");
  const [primaryGoal, setPrimaryGoal] = useState("");
  const [activityLevel, setActivityLevel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);
    const parsed = studentOnboardingSchema.safeParse({
      heightCm: heightCm || undefined,
      startingWeightKg: startingWeightKg || undefined,
      primaryGoal: primaryGoal || undefined,
      activityLevel: activityLevel || undefined,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }
    setLoading(true);
    try {
      await updateMyStudentProfile(supabase, parsed.data);
      await refreshProfile();
      router.replace("/(student)/(tabs)/dashboard");
    } catch {
      setError("Não foi possível salvar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
        <Text style={{ fontSize: 20, fontWeight: "600", color: theme.foreground }}>
          Conte um pouco sobre você
        </Text>
        <TextField label="Altura (cm)" value={heightCm} onChangeText={setHeightCm} keyboardType="numeric" />
        <TextField
          label="Peso inicial (kg)"
          value={startingWeightKg}
          onChangeText={setStartingWeightKg}
          keyboardType="numeric"
        />
        <TextField label="Objetivo principal" value={primaryGoal} onChangeText={setPrimaryGoal} />
        <TextField label="Nível de atividade" value={activityLevel} onChangeText={setActivityLevel} />
        {error && <Text style={{ color: theme.danger }}>{error}</Text>}
        <PrimaryButton label={loading ? "Salvando..." : "Continuar"} onPress={onSubmit} loading={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}
