import { View, Text } from "react-native";
import { useTheme } from "@/lib/theme";

type Point = { measured_at: string; weight_kg: number | null };

/** Minimal flexbox bar chart — avoids pulling in an SVG/charting dependency for one series. */
export function WeightBars({ points }: { points: Point[] }) {
  const theme = useTheme();
  const values = points.filter((p): p is { measured_at: string; weight_kg: number } => p.weight_kg != null);

  if (values.length < 2) {
    return (
      <Text style={{ color: theme.muted, fontSize: 13 }}>
        Registre ao menos duas medições para ver a evolução.
      </Text>
    );
  }

  const weights = values.map((v) => v.weight_kg);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const range = max - min || 1;

  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 4, height: 120 }}>
      {values.map((v) => (
        <View key={v.measured_at} style={{ alignItems: "center", flex: 1, gap: 4 }}>
          <View
            style={{
              width: "100%",
              height: 8 + ((v.weight_kg - min) / range) * 92,
              backgroundColor: theme.primary,
              borderRadius: 3,
            }}
          />
        </View>
      ))}
    </View>
  );
}
