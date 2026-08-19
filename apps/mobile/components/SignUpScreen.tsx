import { useState } from "react";
import { useRouter } from "expo-router";
import { SafeAreaView, ScrollView, Text } from "react-native";
import { studentSignUpSchema, type ProfileRole } from "@rising-life/types";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/theme";
import { TextField } from "./TextField";
import { PrimaryButton } from "./PrimaryButton";

export function SignUpScreen({ role, title }: { role: ProfileRole; title: string }) {
  const theme = useTheme();
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);
    const parsed = studentSignUpSchema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }
    setLoading(true);
    const { error: authError } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: { data: { role, full_name: parsed.data.fullName } },
    });
    setLoading(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    router.replace("/confirm-email");
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24, gap: 16 }}>
        <Text style={{ fontSize: 20, fontWeight: "600", color: theme.foreground, textAlign: "center" }}>
          {title}
        </Text>
        <TextField label="Nome completo" value={fullName} onChangeText={setFullName} />
        <TextField label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <TextField label="Senha" value={password} onChangeText={setPassword} secureTextEntry />
        {error && <Text style={{ color: theme.danger }}>{error}</Text>}
        <PrimaryButton label={loading ? "Criando conta..." : "Criar conta"} onPress={onSubmit} loading={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}
