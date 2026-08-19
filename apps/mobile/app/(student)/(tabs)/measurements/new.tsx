import { useState } from "react";
import { useRouter } from "expo-router";
import { SafeAreaView, ScrollView, Text } from "react-native";
import { bodyMeasurementSchema } from "@rising-life/types";
import { createBodyMeasurement } from "@rising-life/data";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme";
import { TextField } from "@/components/TextField";
import { PrimaryButton } from "@/components/PrimaryButton";

export default function NewMeasurementScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { session } = useAuth();
  const [weightKg, setWeightKg] = useState("");
  const [bodyFatPct, setBodyFatPct] = useState("");
  const [waistCm, setWaistCm] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    if (!session?.user) return;
    setError(null);
    const parsed = bodyMeasurementSchema.safeParse({
      studentId: session.user.id,
      weightKg: weightKg || undefined,
      bodyFatPct: bodyFatPct || undefined,
      waistCm: waistCm || undefined,
      notes: notes || undefined,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }
    setLoading(true);
    try {
      await createBodyMeasurement(supabase, parsed.data);
      router.back();
    } catch {
      setError("Não foi possível salvar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <Text style={{ fontSize: 18, fontWeight: "600", color: theme.foreground }}>Nova medição</Text>
        <TextField label="Peso (kg)" value={weightKg} onChangeText={setWeightKg} keyboardType="numeric" />
        <TextField label="% de gordura" value={bodyFatPct} onChangeText={setBodyFatPct} keyboardType="numeric" />
        <TextField label="Cintura (cm)" value={waistCm} onChangeText={setWaistCm} keyboardType="numeric" />
        <TextField label="Notas" value={notes} onChangeText={setNotes} />
        {error && <Text style={{ color: theme.danger }}>{error}</Text>}
        <PrimaryButton label={loading ? "Salvando..." : "Salvar medição"} onPress={onSubmit} loading={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}
