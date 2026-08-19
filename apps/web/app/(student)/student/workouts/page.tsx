import Link from "next/link";
import { getAssignedWorkoutPlans } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";

export default async function StudentWorkoutsPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const plans = await getAssignedWorkoutPlans(supabase, auth.user.id);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Meus treinos</h1>
      {plans.length === 0 ? (
        <p className="text-sm opacity-70">Nenhum treino atribuído ainda.</p>
      ) : (
        <ul className="space-y-3">
          {plans.map((plan) => (
            <li key={plan.id}>
              <Link
                href={`/student/workouts/${plan.id}`}
                className="block rounded-lg border border-[rgb(var(--border))] p-4 hover:bg-[rgb(var(--surface))]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{plan.title}</span>
                  <span className="text-xs uppercase opacity-60">{plan.status}</span>
                </div>
                {plan.description && <p className="mt-1 text-sm opacity-70">{plan.description}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
