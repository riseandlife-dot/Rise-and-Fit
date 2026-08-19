import { getMyProfessionalLinks } from "@rising-life/data";
import { createClient } from "@/lib/supabase/server";
import { RedeemCodeForm } from "./RedeemCodeForm";
import { RespondButtons, EndLinkButton } from "./LinkActions";

export default async function StudentTrainerPage() {
  const supabase = await createClient();
  const links = await getMyProfessionalLinks(supabase);

  const active = links.filter((l) => l.status === "active");
  const pending = links.filter((l) => l.status === "pending");

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold">Meu Personal</h1>

      {pending.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium uppercase opacity-70">Solicitações pendentes</h2>
          {pending.map((l) => (
            <div
              key={l.id}
              className="flex items-center justify-between rounded-lg border border-[rgb(var(--border))] p-4"
            >
              <span>{l.professional?.full_name ?? l.professional?.email}</span>
              <RespondButtons linkId={l.id} />
            </div>
          ))}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase opacity-70">Vinculado atualmente</h2>
        {active.length === 0 ? (
          <p className="text-sm opacity-70">Você ainda não tem um personal vinculado.</p>
        ) : (
          active.map((l) => (
            <div
              key={l.id}
              className="flex items-center justify-between rounded-lg border border-[rgb(var(--border))] p-4"
            >
              <span>{l.professional?.full_name ?? l.professional?.email}</span>
              <EndLinkButton linkId={l.id} />
            </div>
          ))
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase opacity-70">Vincular com um código de convite</h2>
        <RedeemCodeForm />
      </section>
    </div>
  );
}
