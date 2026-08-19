import { SafeAreaView, Text } from "react-native";
import { useTheme } from "@/lib/theme";

export default function ConfirmEmailScreen() {
  const theme = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 }}>
      <Text style={{ fontSize: 18, fontWeight: "600", color: theme.foreground, textAlign: "center" }}>
        Confirme seu e-mail
      </Text>
      <Text style={{ color: theme.muted, textAlign: "center" }}>
        Enviamos um link de confirmação para o seu e-mail. Clique nele para ativar sua conta e volte
        para o app depois.
      </Text>
    </SafeAreaView>
  );
}
