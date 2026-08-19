import { UserRoundSearch } from "lucide-react";
import { getMyProfessionalLinks } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { RedeemCodeForm } from "./RedeemCodeForm";
import { RespondButtons, EndLinkButton } from "./LinkActions";

export default async function StudentTrainerPage() {
  const supabase = await createClient();
  const links = await getMyProfessionalLinks(supabase);

  const active = links.filter((l) => l.status === "active");
  const pending = links.filter((l) => l.status === "pending");

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-semibold">Meu Personal</h1>

      {pending.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium uppercase tracking-wide text-[rgb(var(--muted-foreground))]">
            Solicitações pendentes
          </h2>
          {pending.map((l) => (
            <Card key={l.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={l.professional?.full_name ?? l.professional?.email ?? "?"} />
                <span className="font-medium">{l.professional?.full_name ?? l.professional?.email}</span>
              </div>
              <RespondButtons linkId={l.id} />
            </Card>
          ))}
        </section>
      )}

      <section className="space-y-3">
        {active.length === 0 ? (
          <EmptyState
            icon={<UserRoundSearch className="h-6 w-6" aria-hidden="true" />}
            title="Você ainda não possui um personal"
            description="Encontre um profissional para acompanhar sua evolução, ou use um código de convite abaixo."
          />
        ) : (
          active.map((l) => (
            <Card key={l.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={l.professional?.full_name ?? l.professional?.email ?? "?"} />
                <div>
                  <p className="font-medium">{l.professional?.full_name ?? l.professional?.email}</p>
                  <p className="text-xs text-[rgb(var(--muted-foreground))]">Vinculado</p>
                </div>
              </div>
              <EndLinkButton linkId={l.id} />
            </Card>
          ))
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-[rgb(var(--muted-foreground))]">
          Já recebeu um código?
        </h2>
        <RedeemCodeForm />
      </section>
    </div>
  );
}
