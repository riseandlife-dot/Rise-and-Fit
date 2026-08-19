import Link from "next/link";
import { CalendarCheck, PartyPopper, Sparkles, UserRoundSearch } from "lucide-react";
import type { WorkoutPlanDetail, WorkoutSessionWithPlanInfo } from "@rising-life/types";
import {
  getAssignedWorkoutPlans,
  getMyProfessionalLinks,
  getSessionHistory,
  getStudentMeasurements,
  getWorkoutPlanDetail,
} from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { MetricCard } from "@/components/ui/MetricCard";
import { ProgressRing } from "@/components/ui/ProgressRing";

export default async function StudentDashboardPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const [profileLinks, plans, sessions, measurements] = await Promise.all([
    getMyProfessionalLinks(supabase),
    getAssignedWorkoutPlans(supabase, auth.user.id),
    getSessionHistory(supabase, auth.user.id),
    getStudentMeasurements(supabase, auth.user.id),
  ]);

  const hasTrainer = profileLinks.some((l) => l.status === "active");
  const activePlan = plans.find((p) => p.status === "active");
  const activePlanDetail = activePlan ? await getWorkoutPlanDetail(supabase, activePlan.id) : null;

  const today = new Date().toDateString();
  const trainedToday = sessions.some((s) => new Date(s.performed_at).toDateString() === today);

  const latest = measurements[measurements.length - 1];
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 30);
  const baseline = [...measurements].reverse().find((m) => new Date(m.measured_at) < cutoff) ?? measurements[0];
  const delta =
    latest?.weight_kg != null && baseline?.weight_kg != null ? latest.weight_kg - baseline.weight_kg : undefined;

  const firstName = (auth.user.user_metadata?.full_name as string | undefined)?.split(" ")[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Olá{firstName ? `, ${firstName}` : ""} 👋</h1>
        <p className="text-sm text-[rgb(var(--muted-foreground))]">Vamos continuar sua evolução?</p>
      </div>

      {!hasTrainer ? (
        <EmptyState
          icon={<UserRoundSearch className="h-6 w-6" aria-hidden="true" />}
          title="Encontre um profissional"
          description="Vincule-se a um personal trainer para receber treinos personalizados."
          action={
            <Link href="/student/profile/trainer">
              <Button>Encontrar personal</Button>
            </Link>
          }
        />
      ) : !activePlanDetail ? (
        <EmptyState
          icon={<Sparkles className="h-6 w-6" aria-hidden="true" />}
          title="Seu personal está preparando seu treino"
          description="Assim que ele publicar um plano, ele aparece aqui."
        />
      ) : trainedToday ? (
        <Card className="flex items-center gap-3 bg-[rgb(var(--primary-soft))]">
          <PartyPopper className="h-6 w-6 text-[rgb(var(--primary))]" aria-hidden="true" />
          <div>
            <p className="font-medium">Treino concluído hoje! 🔥</p>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">Continue assim.</p>
          </div>
        </Card>
      ) : (
        <NextWorkoutCard plan={activePlanDetail} sessions={sessions} />
      )}

      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          label="Peso atual"
          value={latest?.weight_kg != null ? latest.weight_kg.toString() : "—"}
          unit="kg"
          delta={delta}
          deltaLabel={
            delta != null
              ? `${delta > 0 ? "+" : ""}${delta.toFixed(1)} kg nos últimos 30 dias`
              : undefined
          }
        />
        {activePlanDetail && <WeeklyConsistencyCard plan={activePlanDetail} sessions={sessions} />}
      </div>
    </div>
  );
}

function NextWorkoutCard({
  plan,
  sessions,
}: {
  plan: WorkoutPlanDetail;
  sessions: WorkoutSessionWithPlanInfo[];
}) {
  const days = plan.workout_plan_days;
  if (days.length === 0) {
    return (
      <EmptyState
        icon={<Sparkles className="h-6 w-6" aria-hidden="true" />}
        title="Seu plano ainda não tem dias configurados"
        description="Assim que seu personal adicionar exercícios, seu próximo treino aparece aqui."
      />
    );
  }

  const recentDayIds = new Set(
    sessions
      .filter((s) => s.workout_plan_id === plan.id)
      .slice(0, days.length)
      .map((s) => s.workout_plan_day_id)
      .filter(Boolean),
  );
  const next = days.find((d) => !recentDayIds.has(d.id)) ?? days[0]!;

  return (
    <Card className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-[rgb(var(--muted-foreground))]">
        <CalendarCheck className="h-4 w-4" aria-hidden="true" />
        Próximo treino
      </div>
      <div>
        <p className="font-display text-xl font-semibold">{next.label}</p>
        <p className="text-sm text-[rgb(var(--muted-foreground))]">
          {next.workout_plan_exercises.length}{" "}
          {next.workout_plan_exercises.length === 1 ? "exercício" : "exercícios"}
        </p>
      </div>
      <Link href={`/student/workouts/${plan.id}/session/${next.id}`}>
        <Button className="w-full">Começar treino</Button>
      </Link>
    </Card>
  );
}

function WeeklyConsistencyCard({
  plan,
  sessions,
}: {
  plan: WorkoutPlanDetail;
  sessions: WorkoutSessionWithPlanInfo[];
}) {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const daysThisWeek = new Set(
    sessions
      .filter((s) => s.workout_plan_id === plan.id && new Date(s.performed_at) >= weekAgo)
      .map((s) => s.workout_plan_day_id)
      .filter(Boolean),
  );
  const total = plan.workout_plan_days.length || 1;

  return (
    <Card className="flex flex-col items-center justify-center gap-2 text-center">
      <p className="text-xs font-medium uppercase tracking-wide text-[rgb(var(--muted-foreground))]">
        Consistência da semana
      </p>
      <ProgressRing value={daysThisWeek.size} max={total} label={`${daysThisWeek.size}/${total}`} />
      <p className="text-xs text-[rgb(var(--muted-foreground))]">dias do plano nos últimos 7 dias</p>
    </Card>
  );
}
