import { ActivityIndicator, Pressable, Text } from "react-native";
import { useTheme } from "@/lib/theme";

export function PrimaryButton({
  label,
  onPress,
  loading,
  disabled,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={{
        backgroundColor: theme.primary,
        opacity: disabled || loading ? 0.6 : 1,
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: "center",
      }}
    >
      {loading ? (
        <ActivityIndicator color={theme.primaryForeground} />
      ) : (
        <Text style={{ color: theme.primaryForeground, fontWeight: "600" }}>{label}</Text>
      )}
    </Pressable>
  );
}
