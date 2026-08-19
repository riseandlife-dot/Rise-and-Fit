import { useCallback, useState } from "react";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView, ScrollView, Text, View } from "react-native";
import { workoutSessionInputSchema, type WorkoutExerciseLogInput, type WorkoutPlanDetail } from "@rising-life/types";
import { getWorkoutPlanDetail, logWorkoutSession } from "@rising-life/data";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/theme";
import { TextField } from "@/components/TextField";
import { PrimaryButton } from "@/components/PrimaryButton";

export default function SessionScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { planId, dayId } = useLocalSearchParams<{ planId: string; dayId: string }>();
  const [plan, setPlan] = useState<WorkoutPlanDetail | null>(null);
  const [logs, setLogs] = useState<WorkoutExerciseLogInput[]>([]);
  const [overallNotes, setOverallNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!planId) return;
      getWorkoutPlanDetail(supabase, planId).then((p) => {
        setPlan(p);
        const day = p.workout_plan_days.find((d) => d.id === dayId);
        const initial = (day?.workout_plan_exercises ?? []).flatMap((ex) =>
          Array.from({ length: ex.prescribed_sets ?? 1 }, (_, i) => ({
            workoutPlanExerciseId: ex.id,
            exerciseId: ex.exercise_id,
            setNumber: i + 1,
            loadKg: ex.prescribed_load_kg ?? undefined,
          })),
        );
        setLogs(initial);
      });
    }, [planId, dayId]),
  );

  const day = plan?.workout_plan_days.find((d) => d.id === dayId);

  function updateLog(index: number, patch: Partial<WorkoutExerciseLogInput>) {
    setLogs((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  async function onSubmit() {
    setError(null);
    const parsed = workoutSessionInputSchema.safeParse({
      workoutPlanId: planId,
      workoutPlanDayId: dayId,
      overallNotes: overallNotes || undefined,
      logs,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }
    setLoading(true);
    try {
      await logWorkoutSession(supabase, parsed.data);
      router.replace("/(student)/(tabs)/history");
    } catch {
      setError("Não foi possível salvar a sessão.");
    } finally {
      setLoading(false);
    }
  }

  if (!day) return null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <Text style={{ fontSize: 18, fontWeight: "600", color: theme.foreground }}>{day.label}</Text>

        {day.workout_plan_exercises.map((ex) => (
          <View key={ex.id} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, gap: 8 }}>
            <Text style={{ fontWeight: "600", color: theme.foreground }}>{ex.exercise_catalog.name}</Text>
            {logs
              .map((row, index) => ({ row, index }))
              .filter(({ row }) => row.workoutPlanExerciseId === ex.id)
              .map(({ row, index }) => (
                <View key={index} style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                  <Text style={{ color: theme.muted, width: 50 }}>Série {row.setNumber}</Text>
                  <TextField
                    label="Reps"
                    keyboardType="numeric"
                    value={row.repsCompleted?.toString() ?? ""}
                    onChangeText={(v) => updateLog(index, { repsCompleted: v ? Number(v) : undefined })}
                  />
                  <TextField
                    label="Carga"
                    keyboardType="numeric"
                    value={row.loadKg?.toString() ?? ""}
                    onChangeText={(v) => updateLog(index, { loadKg: v ? Number(v) : undefined })}
                  />
                </View>
              ))}
          </View>
        ))}

        <TextField label="Observações gerais" value={overallNotes} onChangeText={setOverallNotes} />
        {error && <Text style={{ color: theme.danger }}>{error}</Text>}
        <PrimaryButton label={loading ? "Salvando..." : "Concluir sessão"} onPress={onSubmit} loading={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}
