import { useState } from "react";
import { Link } from "expo-router";
import { SafeAreaView, ScrollView, Text, View } from "react-native";
import { loginSchema } from "@rising-life/types";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/theme";
import { TextField } from "@/components/TextField";
import { PrimaryButton } from "@/components/PrimaryButton";

export default function LoginScreen() {
  const theme = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }
    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword(parsed.data);
    setLoading(false);
    if (authError) setError("E-mail ou senha inválidos");
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24, gap: 16 }}>
        <Text style={{ fontSize: 24, fontWeight: "600", color: theme.foreground, textAlign: "center" }}>
          Rise and Life
        </Text>
        <TextField label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <TextField label="Senha" value={password} onChangeText={setPassword} secureTextEntry />
        {error && <Text style={{ color: theme.danger }}>{error}</Text>}
        <PrimaryButton label={loading ? "Entrando..." : "Entrar"} onPress={onSubmit} loading={loading} />
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 12 }}>
          <Link href="/signup-student" style={{ color: theme.foreground, textDecorationLine: "underline" }}>
            Sou aluno
          </Link>
          <Link href="/signup-professional" style={{ color: theme.foreground, textDecorationLine: "underline" }}>
            Sou personal
          </Link>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
