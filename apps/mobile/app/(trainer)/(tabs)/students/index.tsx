import { useCallback, useState } from "react";
import { Link, useFocusEffect } from "expo-router";
import { FlatList, Pressable, SafeAreaView, Text, View } from "react-native";
import { getMyProfessionalProfile, getMyStudentLinks, requestStudentLink } from "@rising-life/data";
import { requestStudentLinkSchema, type ProfessionalLinkWithStudent } from "@rising-life/types";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/theme";
import { TextField } from "@/components/TextField";
import { PrimaryButton } from "@/components/PrimaryButton";

export default function StudentsListScreen() {
  const theme = useTheme();
  const [links, setLinks] = useState<ProfessionalLinkWithStudent[]>([]);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const [profile, studentLinks] = await Promise.all([
      getMyProfessionalProfile(supabase),
      getMyStudentLinks(supabase),
    ]);
    setInviteCode(profile.invite_code);
    setLinks(studentLinks);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function onInvite() {
    setError(null);
    const parsed = requestStudentLinkSchema.safeParse({ studentEmail: email });
    if (!parsed.success) {
      setError("E-mail inválido");
      return;
    }
    setLoading(true);
    try {
      await requestStudentLink(supabase, parsed.data.studentEmail);
      setEmail("");
      await load();
    } catch {
      setError("Aluno não encontrado ou já vinculado");
    } finally {
      setLoading(false);
    }
  }

  const active = links.filter((l) => l.status === "active");

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <FlatList
        contentContainerStyle={{ padding: 16, gap: 12 }}
        data={active}
        keyExtractor={(l) => l.id}
        ListHeaderComponent={
          <View style={{ gap: 16, marginBottom: 16 }}>
            {inviteCode && (
              <View style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12 }}>
                <Text style={{ fontSize: 11, color: theme.muted, textTransform: "uppercase" }}>
                  Seu código de convite
                </Text>
                <Text style={{ fontSize: 18, fontWeight: "700", color: theme.foreground, letterSpacing: 2 }}>
                  {inviteCode}
                </Text>
              </View>
            )}
            <View style={{ gap: 8 }}>
              <TextField label="Convidar por e-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
              {error && <Text style={{ color: theme.danger }}>{error}</Text>}
              <PrimaryButton label={loading ? "Enviando..." : "Convidar"} onPress={onInvite} loading={loading} />
            </View>
          </View>
        }
        ListEmptyComponent={<Text style={{ color: theme.muted }}>Nenhum aluno vinculado ainda.</Text>}
        renderItem={({ item }) => (
          <Link href={`/(trainer)/(tabs)/students/${item.student_id}`} asChild>
            <Pressable style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, marginBottom: 8 }}>
              <Text style={{ color: theme.foreground, fontWeight: "600" }}>
                {item.student?.full_name ?? item.student?.email}
              </Text>
            </Pressable>
          </Link>
        )}
      />
    </SafeAreaView>
  );
}
