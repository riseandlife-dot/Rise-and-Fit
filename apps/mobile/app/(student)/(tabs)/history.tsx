import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { FlatList, SafeAreaView, Text, View } from "react-native";
import { getSessionHistory } from "@rising-life/data";
import type { WorkoutSessionWithPlanInfo } from "@rising-life/types";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme";

export default function HistoryScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const [sessions, setSessions] = useState<WorkoutSessionWithPlanInfo[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (session?.user) getSessionHistory(supabase, session.user.id).then(setSessions);
    }, [session]),
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <FlatList
        contentContainerStyle={{ padding: 16, gap: 12 }}
        data={sessions}
        keyExtractor={(s) => s.id}
        ListEmptyComponent={<Text style={{ color: theme.muted }}>Nenhuma sessão registrada ainda.</Text>}
        renderItem={({ item }) => (
          <View style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, marginBottom: 8 }}>
            <Text style={{ fontWeight: "600", color: theme.foreground }}>
              {item.workout_plans?.title ?? "Treino"}
            </Text>
            {item.workout_plan_days?.label && (
              <Text style={{ color: theme.muted, fontSize: 13 }}>{item.workout_plan_days.label}</Text>
            )}
            <Text style={{ color: theme.muted, fontSize: 12 }}>
              {new Date(item.performed_at).toLocaleString("pt-BR")}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
