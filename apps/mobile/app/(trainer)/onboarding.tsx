import { useState } from "react";
import { useRouter } from "expo-router";
import { SafeAreaView, ScrollView, Text } from "react-native";
import { professionalOnboardingSchema } from "@rising-life/types";
import { updateMyProfessionalProfile } from "@rising-life/data";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme";
import { TextField } from "@/components/TextField";
import { PrimaryButton } from "@/components/PrimaryButton";

export default function ProfessionalOnboardingScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [bio, setBio] = useState("");
  const [certifications, setCertifications] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);
    const parsed = professionalOnboardingSchema.safeParse({
      bio: bio || undefined,
      certifications: certifications || undefined,
      registrationNumber: registrationNumber || undefined,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }
    setLoading(true);
    try {
      await updateMyProfessionalProfile(supabase, parsed.data);
      await refreshProfile();
      router.replace("/(trainer)/(tabs)/students");
    } catch {
      setError("Não foi possível salvar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
        <Text style={{ fontSize: 20, fontWeight: "600", color: theme.foreground }}>
          Complete seu perfil profissional
        </Text>
        <TextField label="Bio" value={bio} onChangeText={setBio} />
        <TextField label="Certificações" value={certifications} onChangeText={setCertifications} />
        <TextField label="Registro (CREF)" value={registrationNumber} onChangeText={setRegistrationNumber} />
        {error && <Text style={{ color: theme.danger }}>{error}</Text>}
        <PrimaryButton label={loading ? "Salvando..." : "Continuar"} onPress={onSubmit} loading={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}
