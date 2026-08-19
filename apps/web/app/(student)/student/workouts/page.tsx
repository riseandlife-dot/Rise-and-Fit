import Link from "next/link";
import { Dumbbell, History } from "lucide-react";
import { getAssignedWorkoutPlans } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";

const STATUS_LABEL: Record<string, string> = {
  draft: "Rascunho",
  active: "Ativo",
  archived: "Arquivado",
};

export default async function StudentWorkoutsPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const plans = await getAssignedWorkoutPlans(supabase, auth.user.id);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Treinos</h1>
        <Link
          href="/student/workouts/history"
          className="flex items-center gap-1.5 text-sm font-medium text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))]"
        >
          <History className="h-4 w-4" aria-hidden="true" />
          Histórico
        </Link>
      </div>

      {plans.length === 0 ? (
        <EmptyState
          icon={<Dumbbell className="h-6 w-6" aria-hidden="true" />}
          title="Nenhum treino atribuído ainda"
          description="Assim que seu personal criar um plano, ele aparece aqui."
        />
      ) : (
        <ul className="space-y-3">
          {plans.map((plan) => (
            <li key={plan.id}>
              <Link href={`/student/workouts/${plan.id}`}>
                <Card interactive className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{plan.title}</span>
                    <Badge tone={plan.status === "active" ? "primary" : "muted"}>
                      {STATUS_LABEL[plan.status] ?? plan.status}
                    </Badge>
                  </div>
                  {plan.description && (
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">{plan.description}</p>
                  )}
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
