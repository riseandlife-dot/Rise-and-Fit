import Link from "next/link";
import { getStudentMeasurements } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { WeightChart } from "@/components/WeightChart";

export default async function StudentDashboardPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const measurements = await getStudentMeasurements(supabase, auth.user.id);
  const latest = measurements[measurements.length - 1];
  const first = measurements[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Sua evolução</h1>
        <Link
          href="/student/measurements/new"
          className="rounded-md bg-[rgb(var(--primary))] px-3 py-1.5 text-sm font-medium text-[rgb(var(--primary-foreground))]"
        >
          + Nova medição
        </Link>
      </div>

      {measurements.length === 0 ? (
        <p className="text-sm opacity-70">
          Você ainda não registrou nenhuma medição.{" "}
          <Link href="/student/measurements/new" className="underline">
            Registre a primeira
          </Link>
          .
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Stat label="Peso atual" value={latest?.weight_kg ? `${latest.weight_kg} kg` : "—"} />
            <Stat label="Peso inicial" value={first?.weight_kg ? `${first.weight_kg} kg` : "—"} />
            <Stat label="Medições registradas" value={String(measurements.length)} />
          </div>
          <div className="rounded-lg border border-[rgb(var(--border))] p-4">
            <WeightChart points={measurements} />
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[rgb(var(--border))] p-4">
      <p className="text-xs uppercase opacity-60">{label}</p>
      <p className="text-lg font-semibold">{value}</p>
    </div>
  );
}
