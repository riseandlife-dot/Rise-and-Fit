import Link from "next/link";
import { getMyProfessionalProfile, getMyStudentLinks } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { RequestLinkForm } from "./RequestLinkForm";
import { InviteCodeCard } from "./InviteCodeCard";
import { EndLinkButton } from "./EndLinkButton";

export default async function TrainerStudentsPage() {
  const supabase = await createClient();
  const [profile, links] = await Promise.all([
    getMyProfessionalProfile(supabase),
    getMyStudentLinks(supabase),
  ]);

  const active = links.filter((l) => l.status === "active");
  const pending = links.filter((l) => l.status === "pending" && l.initiated_by === "professional");

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold">Alunos</h1>

      <InviteCodeCard code={profile.invite_code} />

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase opacity-70">Convidar por e-mail</h2>
        <RequestLinkForm />
      </section>

      {pending.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium uppercase opacity-70">Aguardando resposta do aluno</h2>
          {pending.map((l) => (
            <div key={l.id} className="rounded-lg border border-[rgb(var(--border))] p-4 text-sm">
              {l.student?.full_name ?? l.student?.email}
            </div>
          ))}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase opacity-70">Alunos vinculados</h2>
        {active.length === 0 ? (
          <p className="text-sm opacity-70">Nenhum aluno vinculado ainda.</p>
        ) : (
          active.map((l) => (
            <div
              key={l.id}
              className="flex items-center justify-between rounded-lg border border-[rgb(var(--border))] p-4"
            >
              <Link href={`/trainer/students/${l.student_id}`} className="font-medium hover:underline">
                {l.student?.full_name ?? l.student?.email}
              </Link>
              <EndLinkButton linkId={l.id} />
            </div>
          ))
        )}
      </section>
    </div>
  );
}
