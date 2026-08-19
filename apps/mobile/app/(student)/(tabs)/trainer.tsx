import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { SafeAreaView, ScrollView, Text, View } from "react-native";
import {
  endLink,
  getMyProfessionalLinks,
  redeemInviteCode,
  respondToLinkRequest,
} from "@rising-life/data";
import type { StudentLinkWithProfessional } from "@rising-life/types";
import { redeemInviteCodeSchema } from "@rising-life/types";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/theme";
import { TextField } from "@/components/TextField";
import { PrimaryButton } from "@/components/PrimaryButton";

export default function StudentTrainerScreen() {
  const theme = useTheme();
  const [links, setLinks] = useState<StudentLinkWithProfessional[]>([]);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLinks(await getMyProfessionalLinks(supabase));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function onRedeem() {
    setError(null);
    const parsed = redeemInviteCodeSchema.safeParse({ code });
    if (!parsed.success) {
      setError("Código inválido");
      return;
    }
    setLoading(true);
    try {
      await redeemInviteCode(supabase, parsed.data.code);
      setCode("");
      await load();
    } catch {
      setError("Código inválido ou já utilizado");
    } finally {
      setLoading(false);
    }
  }

  const active = links.filter((l) => l.status === "active");
  const pending = links.filter((l) => l.status === "pending");

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }}>
        {pending.length > 0 && (
          <View style={{ gap: 8 }}>
            <SectionTitle text="Solicitações pendentes" />
            {pending.map((l) => (
              <View key={l.id} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, gap: 8 }}>
                <Text style={{ color: theme.foreground }}>{l.professional?.full_name ?? l.professional?.email}</Text>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <PrimaryButton
                    label="Aceitar"
                    onPress={async () => {
                      await respondToLinkRequest(supabase, l.id, "active");
                      load();
                    }}
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={{ gap: 8 }}>
          <SectionTitle text="Vinculado atualmente" />
          {active.length === 0 ? (
            <Text style={{ color: theme.muted }}>Você ainda não tem um personal vinculado.</Text>
          ) : (
            active.map((l) => (
              <View key={l.id} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12 }}>
                <Text style={{ color: theme.foreground }}>{l.professional?.full_name ?? l.professional?.email}</Text>
                <Text
                  style={{ color: theme.danger, marginTop: 8 }}
                  onPress={async () => {
                    await endLink(supabase, l.id);
                    load();
                  }}
                >
                  Encerrar vínculo
                </Text>
              </View>
            ))
          )}
        </View>

        <View style={{ gap: 8 }}>
          <SectionTitle text="Vincular com um código de convite" />
          <TextField label="Código" value={code} onChangeText={setCode} autoCapitalize="characters" />
          {error && <Text style={{ color: theme.danger }}>{error}</Text>}
          <PrimaryButton label={loading ? "Vinculando..." : "Vincular"} onPress={onRedeem} loading={loading} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionTitle({ text }: { text: string }) {
  const theme = useTheme();
  return (
    <Text style={{ fontSize: 12, fontWeight: "600", color: theme.muted, textTransform: "uppercase" }}>
      {text}
    </Text>
  );
}
