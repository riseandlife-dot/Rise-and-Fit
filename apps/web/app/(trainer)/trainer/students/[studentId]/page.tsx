import Link from "next/link";
import { getAssignedWorkoutPlans, getStudentMeasurements } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { WeightChart } from "@/components/WeightChart";
import { PlanActions } from "./PlanActions";
import { AddMeasurementForm } from "./AddMeasurementForm";

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const supabase = await createClient();

  const [{ data: student }, measurements, plans] = await Promise.all([
    supabase.from("profiles").select("full_name, email").eq("id", studentId).single(),
    getStudentMeasurements(supabase, studentId),
    getAssignedWorkoutPlans(supabase, studentId),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold">{student?.full_name}</h1>
        <p className="text-sm opacity-70">{student?.email}</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase opacity-70">Evolução</h2>
        {measurements.length < 2 ? (
          <p className="text-sm opacity-70">Sem medições suficientes para o gráfico.</p>
        ) : (
          <div className="rounded-lg border border-[rgb(var(--border))] p-4">
            <WeightChart points={measurements} />
          </div>
        )}
        <AddMeasurementForm studentId={studentId} />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium uppercase opacity-70">Treinos</h2>
          <Link
            href={`/trainer/students/${studentId}/plans/new`}
            className="rounded-md bg-[rgb(var(--primary))] px-3 py-1.5 text-sm font-medium text-[rgb(var(--primary-foreground))]"
          >
            + Novo treino
          </Link>
        </div>
        {plans.length === 0 ? (
          <p className="text-sm opacity-70">Nenhum treino criado ainda.</p>
        ) : (
          <ul className="space-y-2">
            {plans.map((plan) => (
              <li
                key={plan.id}
                className="flex items-center justify-between rounded-lg border border-[rgb(var(--border))] p-4"
              >
                <div>
                  <Link
                    href={`/trainer/students/${studentId}/plans/${plan.id}/edit`}
                    className="font-medium hover:underline"
                  >
                    {plan.title}
                  </Link>
                  <p className="text-xs uppercase opacity-60">{plan.status}</p>
                </div>
                <PlanActions planId={plan.id} studentId={studentId} status={plan.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
