import { Text, TextInput, View, type TextInputProps } from "react-native";
import { useTheme } from "@/lib/theme";

export function TextField({
  label,
  ...props
}: TextInputProps & { label: string }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ color: theme.foreground, fontSize: 13, fontWeight: "500" }}>{label}</Text>
      <TextInput
        placeholderTextColor={theme.muted}
        style={{
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: 10,
          color: theme.foreground,
        }}
        {...props}
      />
    </View>
  );
}
