import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { FlatList, SafeAreaView, Text, View } from "react-native";
import { createExercise, getExerciseCatalog } from "@rising-life/data";
import { exerciseCatalogInputSchema, type Tables } from "@rising-life/types";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/theme";
import { TextField } from "@/components/TextField";
import { PrimaryButton } from "@/components/PrimaryButton";

export default function TrainerExercisesScreen() {
  const theme = useTheme();
  const [exercises, setExercises] = useState<Tables<"exercise_catalog">[]>([]);
  const [name, setName] = useState("");
  const [muscleGroup, setMuscleGroup] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setExercises(await getExerciseCatalog(supabase));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function onAdd() {
    setError(null);
    const parsed = exerciseCatalogInputSchema.safeParse({ name, muscleGroup: muscleGroup || undefined });
    if (!parsed.success) {
      setError("Nome é obrigatório");
      return;
    }
    setLoading(true);
    try {
      await createExercise(supabase, parsed.data);
      setName("");
      setMuscleGroup("");
      await load();
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <FlatList
        contentContainerStyle={{ padding: 16, gap: 8 }}
        data={exercises}
        keyExtractor={(e) => e.id}
        ListHeaderComponent={
          <View style={{ gap: 8, marginBottom: 16 }}>
            <TextField label="Nome do exercício" value={name} onChangeText={setName} />
            <TextField label="Grupo muscular" value={muscleGroup} onChangeText={setMuscleGroup} />
            {error && <Text style={{ color: theme.danger }}>{error}</Text>}
            <PrimaryButton label={loading ? "Salvando..." : "+ Adicionar"} onPress={onAdd} loading={loading} />
          </View>
        }
        renderItem={({ item }) => (
          <View style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, marginBottom: 8 }}>
            <Text style={{ color: theme.foreground, fontWeight: "600" }}>{item.name}</Text>
            {item.muscle_group && <Text style={{ color: theme.muted, fontSize: 13 }}>{item.muscle_group}</Text>}
          </View>
        )}
      />
    </SafeAreaView>
  );
}
