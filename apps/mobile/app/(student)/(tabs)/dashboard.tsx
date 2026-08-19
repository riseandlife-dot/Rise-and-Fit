import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { RefreshControl, SafeAreaView, ScrollView, Text, View } from "react-native";
import { getStudentMeasurements } from "@rising-life/data";
import type { Tables } from "@rising-life/types";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme";
import { WeightBars } from "@/components/WeightBars";

export default function DashboardScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const [measurements, setMeasurements] = useState<Tables<"body_measurements">[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!session?.user) return;
    setMeasurements(await getStudentMeasurements(supabase, session.user.id));
  }, [session]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const latest = measurements[measurements.length - 1];
  const first = measurements[0];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
          />
        }
      >
        <Text style={{ fontSize: 20, fontWeight: "600", color: theme.foreground }}>Sua evolução</Text>

        {measurements.length === 0 ? (
          <Text style={{ color: theme.muted }}>Você ainda não registrou nenhuma medição.</Text>
        ) : (
          <>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <Stat label="Peso atual" value={latest?.weight_kg ? `${latest.weight_kg} kg` : "—"} />
              <Stat label="Peso inicial" value={first?.weight_kg ? `${first.weight_kg} kg` : "—"} />
            </View>
            <View style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 16 }}>
              <WeightBars points={measurements} />
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={{ flex: 1, borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12 }}>
      <Text style={{ fontSize: 11, color: theme.muted, textTransform: "uppercase" }}>{label}</Text>
      <Text style={{ fontSize: 16, fontWeight: "600", color: theme.foreground }}>{value}</Text>
    </View>
  );
}
