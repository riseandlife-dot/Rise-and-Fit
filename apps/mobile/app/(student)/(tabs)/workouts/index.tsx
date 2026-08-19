import { useCallback, useState } from "react";
import { Link, useFocusEffect } from "expo-router";
import { FlatList, Pressable, SafeAreaView, Text } from "react-native";
import { getAssignedWorkoutPlans } from "@rising-life/data";
import type { Tables } from "@rising-life/types";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme";

export default function WorkoutsListScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const [plans, setPlans] = useState<Tables<"workout_plans">[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (session?.user) getAssignedWorkoutPlans(supabase, session.user.id).then(setPlans);
    }, [session]),
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <FlatList
        contentContainerStyle={{ padding: 16, gap: 8 }}
        data={plans}
        keyExtractor={(p) => p.id}
        ListEmptyComponent={<Text style={{ color: theme.muted }}>Nenhum treino atribuído ainda.</Text>}
        renderItem={({ item }) => (
          <Link href={`/(student)/(tabs)/workouts/${item.id}`} asChild>
            <Pressable style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, marginBottom: 8 }}>
              <Text style={{ color: theme.foreground, fontWeight: "600" }}>{item.title}</Text>
              <Text style={{ color: theme.muted, fontSize: 12, textTransform: "uppercase" }}>{item.status}</Text>
            </Pressable>
          </Link>
        )}
      />
    </SafeAreaView>
  );
}
