import { useCallback, useState } from "react";
import { Link, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Pressable, SafeAreaView, ScrollView, Text, View } from "react-native";
import { duplicateWorkoutPlan, getAssignedWorkoutPlans, getStudentMeasurements, updateWorkoutPlanStatus } from "@rising-life/data";
import type { Tables } from "@rising-life/types";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/theme";
import { WeightBars } from "@/components/WeightBars";

export default function StudentDetailScreen() {
  const theme = useTheme();
  const { studentId } = useLocalSearchParams<{ studentId: string }>();
  const [student, setStudent] = useState<{ full_name: string; email: string } | null>(null);
  const [measurements, setMeasurements] = useState<Tables<"body_measurements">[]>([]);
  const [plans, setPlans] = useState<Tables<"workout_plans">[]>([]);

  const load = useCallback(async () => {
    if (!studentId) return;
    const [{ data: profile }, m, p] = await Promise.all([
      supabase.from("profiles").select("full_name, email").eq("id", studentId).single(),
      getStudentMeasurements(supabase, studentId),
      getAssignedWorkoutPlans(supabase, studentId),
    ]);
    setStudent(profile);
    setMeasurements(m);
    setPlans(p);
  }, [studentId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }}>
        <View>
          <Text style={{ fontSize: 18, fontWeight: "600", color: theme.foreground }}>{student?.full_name}</Text>
          <Text style={{ color: theme.muted }}>{student?.email}</Text>
        </View>

        <View style={{ gap: 8 }}>
          <SectionTitle text="Evolução" />
          {measurements.length < 2 ? (
            <Text style={{ color: theme.muted }}>Sem medições suficientes para o gráfico.</Text>
          ) : (
            <View style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12 }}>
              <WeightBars points={measurements} />
            </View>
          )}
        </View>

        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <SectionTitle text="Treinos" />
            <Link
              href={`/(trainer)/(tabs)/students/${studentId}/plans/new`}
              style={{ color: theme.primary, fontWeight: "600" }}
            >
              + Novo
            </Link>
          </View>
          {plans.length === 0 ? (
            <Text style={{ color: theme.muted }}>Nenhum treino criado ainda.</Text>
          ) : (
            plans.map((plan) => (
              <View key={plan.id} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, gap: 8 }}>
                <Text style={{ color: theme.foreground, fontWeight: "600" }}>{plan.title}</Text>
                <Text style={{ color: theme.muted, fontSize: 12, textTransform: "uppercase" }}>{plan.status}</Text>
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <Pressable onPress={async () => { await duplicateWorkoutPlan(supabase, plan.id); load(); }}>
                    <Text style={{ color: theme.primary }}>Duplicar</Text>
                  </Pressable>
                  {plan.status === "draft" && (
                    <Pressable onPress={async () => { await updateWorkoutPlanStatus(supabase, plan.id, "active"); load(); }}>
                      <Text style={{ color: theme.primary }}>Ativar</Text>
                    </Pressable>
                  )}
                  {plan.status === "active" && (
                    <Pressable onPress={async () => { await updateWorkoutPlanStatus(supabase, plan.id, "archived"); load(); }}>
                      <Text style={{ color: theme.primary }}>Arquivar</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionTitle({ text }: { text: string }) {
  const theme = useTheme();
  return (
    <Text style={{ fontSize: 12, fontWeight: "600", color: theme.muted, textTransform: "uppercase" }}>
      {text}
    </Text>
  );
}
