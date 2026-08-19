import { getStudentMeasurements } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { EvolutionView } from "./EvolutionView";

export default async function EvolutionPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const measurements = await getStudentMeasurements(supabase, auth.user.id);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold">Evolução</h1>
      <EvolutionView measurements={measurements} />
    </div>
  );
}
