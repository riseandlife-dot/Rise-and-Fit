import { useCallback, useState } from "react";
import { Link, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Pressable, SafeAreaView, ScrollView, Text, View } from "react-native";
import { getWorkoutPlanDetail } from "@rising-life/data";
import type { WorkoutPlanDetail } from "@rising-life/types";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/theme";

export default function WorkoutPlanDetailScreen() {
  const theme = useTheme();
  const { planId } = useLocalSearchParams<{ planId: string }>();
  const [plan, setPlan] = useState<WorkoutPlanDetail | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (planId) getWorkoutPlanDetail(supabase, planId).then(setPlan);
    }, [planId]),
  );

  if (!plan) return null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <Text style={{ fontSize: 20, fontWeight: "600", color: theme.foreground }}>{plan.title}</Text>
        {plan.description && <Text style={{ color: theme.muted }}>{plan.description}</Text>}

        {plan.workout_plan_days.map((day) => (
          <View key={day.id} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, gap: 8 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={{ fontWeight: "600", color: theme.foreground }}>{day.label}</Text>
              <Link href={`/(student)/(tabs)/workouts/${plan.id}/session/${day.id}`} asChild>
                <Pressable
                  style={{
                    backgroundColor: theme.primary,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 6,
                  }}
                >
                  <Text style={{ color: theme.primaryForeground, fontWeight: "600", fontSize: 13 }}>
                    Iniciar
                  </Text>
                </Pressable>
              </Link>
            </View>
            {day.workout_plan_exercises.map((ex) => (
              <View key={ex.id} style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ color: theme.foreground, fontSize: 13 }}>{ex.exercise_catalog.name}</Text>
                <Text style={{ color: theme.muted, fontSize: 13 }}>
                  {ex.prescribed_sets ?? "—"}x{ex.prescribed_reps ?? "—"}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
