import Link from "next/link";
import { getStudentMeasurements } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";

export default async function MeasurementsPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const measurements = (await getStudentMeasurements(supabase, auth.user.id)).slice().reverse();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Medições</h1>
        <Link
          href="/student/measurements/new"
          className="rounded-md bg-[rgb(var(--primary))] px-3 py-1.5 text-sm font-medium text-[rgb(var(--primary-foreground))]"
        >
          + Nova medição
        </Link>
      </div>

      {measurements.length === 0 ? (
        <p className="text-sm opacity-70">Nenhuma medição registrada ainda.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[rgb(var(--border))]">
                <th className="py-2 pr-4">Data</th>
                <th className="py-2 pr-4">Peso (kg)</th>
                <th className="py-2 pr-4">% Gordura</th>
                <th className="py-2 pr-4">Cintura (cm)</th>
                <th className="py-2 pr-4">Notas</th>
              </tr>
            </thead>
            <tbody>
              {measurements.map((m) => (
                <tr key={m.id} className="border-b border-[rgb(var(--border))]">
                  <td className="py-2 pr-4">{m.measured_at}</td>
                  <td className="py-2 pr-4">{m.weight_kg ?? "—"}</td>
                  <td className="py-2 pr-4">{m.body_fat_pct ?? "—"}</td>
                  <td className="py-2 pr-4">{m.waist_cm ?? "—"}</td>
                  <td className="py-2 pr-4">{m.notes ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
