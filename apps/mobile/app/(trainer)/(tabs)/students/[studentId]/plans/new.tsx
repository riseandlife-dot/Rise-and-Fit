import { useCallback, useState } from "react";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { Picker } from "@react-native-picker/picker";
import { Pressable, SafeAreaView, ScrollView, Text, View } from "react-native";
import { createWorkoutPlan, getExerciseCatalog } from "@rising-life/data";
import {
  workoutPlanInputSchema,
  type Tables,
  type WorkoutPlanDayInput,
  type WorkoutPlanExerciseInput,
} from "@rising-life/types";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/theme";
import { TextField } from "@/components/TextField";
import { PrimaryButton } from "@/components/PrimaryButton";

function emptyExercise(orderIndex: number): WorkoutPlanExerciseInput {
  return { exerciseId: "", orderIndex, prescribedSets: 3, prescribedReps: "10" };
}

function emptyDay(orderIndex: number): WorkoutPlanDayInput {
  return { orderIndex, label: `Dia ${orderIndex + 1}`, exercises: [emptyExercise(0)] };
}

export default function NewPlanScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { studentId } = useLocalSearchParams<{ studentId: string }>();
  const [exercises, setExercises] = useState<Tables<"exercise_catalog">[]>([]);
  const [title, setTitle] = useState("");
  const [days, setDays] = useState<WorkoutPlanDayInput[]>([emptyDay(0)]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getExerciseCatalog(supabase).then(setExercises);
    }, []),
  );

  function updateDay(index: number, patch: Partial<WorkoutPlanDayInput>) {
    setDays((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  }

  function updateExercise(dayIndex: number, exIndex: number, patch: Partial<WorkoutPlanExerciseInput>) {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIndex
          ? { ...d, exercises: d.exercises.map((e, j) => (j === exIndex ? { ...e, ...patch } : e)) }
          : d,
      ),
    );
  }

  async function onSubmit() {
    if (!studentId) return;
    setError(null);
    const parsed = workoutPlanInputSchema.safeParse({ studentId, title, days });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }
    setLoading(true);
    try {
      const plan = await createWorkoutPlan(supabase, parsed.data);
      router.replace(`/(trainer)/(tabs)/students/${studentId}`);
      void plan;
    } catch {
      setError("Não foi possível criar o treino.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <TextField label="Título do treino" value={title} onChangeText={setTitle} />

        {days.map((day, dayIndex) => (
          <View key={dayIndex} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, gap: 8 }}>
            <TextField label="Nome do dia" value={day.label} onChangeText={(v) => updateDay(dayIndex, { label: v })} />

            {day.exercises.map((ex, exIndex) => (
              <View key={exIndex} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8 }}>
                <Picker
                  selectedValue={ex.exerciseId}
                  onValueChange={(v) => updateExercise(dayIndex, exIndex, { exerciseId: v })}
                >
                  <Picker.Item label="Selecione um exercício" value="" />
                  {exercises.map((ex2) => (
                    <Picker.Item key={ex2.id} label={ex2.name} value={ex2.id} />
                  ))}
                </Picker>
              </View>
            ))}

            <Pressable
              onPress={() =>
                updateDay(dayIndex, { exercises: [...day.exercises, emptyExercise(day.exercises.length)] })
              }
            >
              <Text style={{ color: theme.primary }}>+ Adicionar exercício</Text>
            </Pressable>
          </View>
        ))}

        <Pressable onPress={() => setDays((prev) => [...prev, emptyDay(prev.length)])}>
          <Text style={{ color: theme.primary }}>+ Adicionar dia</Text>
        </Pressable>

        {error && <Text style={{ color: theme.danger }}>{error}</Text>}
        <PrimaryButton label={loading ? "Criando..." : "Criar treino"} onPress={onSubmit} loading={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}
