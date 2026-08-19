import { useCallback, useState } from "react";
import { Link, useFocusEffect } from "expo-router";
import { FlatList, SafeAreaView, Text, View } from "react-native";
import { getStudentMeasurements } from "@rising-life/data";
import type { Tables } from "@rising-life/types";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme";

export default function MeasurementsListScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const [measurements, setMeasurements] = useState<Tables<"body_measurements">[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (session?.user)
        getStudentMeasurements(supabase, session.user.id).then((data) => setMeasurements([...data].reverse()));
    }, [session]),
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ padding: 16 }}>
        <Link
          href="/(student)/(tabs)/measurements/new"
          style={{
            backgroundColor: theme.primary,
            color: theme.primaryForeground,
            textAlign: "center",
            paddingVertical: 10,
            borderRadius: 8,
            fontWeight: "600",
          }}
        >
          + Nova medição
        </Link>
      </View>
      <FlatList
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        data={measurements}
        keyExtractor={(m) => m.id}
        ListEmptyComponent={<Text style={{ color: theme.muted }}>Nenhuma medição registrada ainda.</Text>}
        renderItem={({ item }) => (
          <View style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, marginBottom: 8 }}>
            <Text style={{ color: theme.foreground, fontWeight: "600" }}>{item.measured_at}</Text>
            <Text style={{ color: theme.muted, fontSize: 13 }}>
              {item.weight_kg ? `${item.weight_kg} kg` : "—"}
              {item.body_fat_pct ? ` · ${item.body_fat_pct}% gordura` : ""}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
