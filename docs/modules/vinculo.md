# Módulo: Vínculo Aluno-Personal

## Objetivo

Conectar um Aluno a um Personal Trainer de forma segura — sem expor o diretório de usuários —
e usar esse vínculo como a base de toda permissão cross-role no sistema (um profissional só
enxerga dados de alunos aos quais está ativamente vinculado).

## Fluxo

**Iniciado pelo profissional:**
1. Personal digita o e-mail do aluno e chama a RPC `request_student_link`.
2. Uma linha é criada em `student_professional_links` com `status='pending'`,
   `initiated_by='professional'`.
3. Aluno vê a solicitação pendente e aceita (`status='active'`) ou recusa
   (`status='declined'`) via `UPDATE` direto na tabela (permitido por RLS + validado por
   trigger).

**Iniciado pelo aluno (código de convite):**
1. Personal compartilha seu `invite_code` (visível/regenerável na tela de alunos).
2. Aluno digita o código e chama a RPC `redeem_invite_code`.
3. Vínculo é criado direto com `status='active'` (posse do código = consentimento implícito
   do profissional).

**Encerramento:** qualquer um dos dois lados faz `UPDATE status='ended'` em um vínculo
`active`; a transição é validada por trigger (só quem participa do vínculo pode encerrá-lo).
Histórico (treinos, medições) não é apagado.

## Estrutura

- Web: `app/(student)/student/trainer/*` (aluno), `app/(trainer)/trainer/students/*`
  (profissional).
- Mobile: `app/(student)/(tabs)/trainer.tsx`, `app/(trainer)/(tabs)/students/*`.
- `packages/data/src/services/links.ts` — toda a lógica de leitura/escrita do vínculo.

## Banco de dados

Tabela `student_professional_links` (ver
`supabase/migrations/20260818191242_student_professional_links.sql`):

- `status`: `pending | active | declined | ended`.
- Índice único parcial em `(student_id, professional_id)` para `status in ('pending','active')`
  — evita vínculos duplicados abertos, mas permite vincular de novo após `ended`.
- Trigger `validate_link_roles` — impede que `student_id`/`professional_id` apontem para o
  papel errado.
- Trigger `validate_link_transition` — identidade/timestamps imutáveis; só o lado correto do
  vínculo pode fazer cada transição; `responded_at`/`ended_at`/`ended_by` são carimbados pelo
  servidor, nunca aceitos do cliente.
- Função `is_active_link(student_id, professional_id)` — helper usado pelas policies de RLS de
  **todas** as outras tabelas (perfis, medições, treinos, sessões) para decidir se um
  profissional pode ler os dados de um aluno.

## APIs

RPCs `SECURITY DEFINER` (únicas formas de criar uma linha nesta tabela):
- `request_student_link(p_student_email text)`
- `redeem_invite_code(p_code text)`
- `regenerate_invite_code()` — não cria vínculo, mas pertence ao mesmo fluxo (troca o código do
  profissional).

Funções em `packages/data`: `getMyStudentLinks`, `getMyProfessionalLinks`,
`getPendingLinkRequestsForStudent`, `requestStudentLink`, `redeemInviteCode`,
`respondToLinkRequest`, `endLink`, `getLinkedStudents`.

## Componentes

- Web: `RequestLinkForm`, `InviteCodeCard`, `EndLinkButton`, `RedeemCodeForm`,
  `RespondButtons`.
- Mobile: telas `trainer.tsx` (aluno) e `students/index.tsx` (profissional) com os mesmos
  fluxos inline.

## Regras de negócio

- Um profissional nunca consegue fazer `SELECT` arbitrário na tabela `profiles` por e-mail —
  isso só acontece dentro da RPC `SECURITY DEFINER`, que roda com privilégio elevado mas é
  restrita à lógica de "existe um aluno com esse e-mail?".
- `is_active_link` é o único portão que todo o resto do sistema usa para liberar acesso
  cross-role — qualquer mudança de regra de permissão profissional→aluno deve passar por essa
  função.

## Casos de uso

- Personal convida aluno por e-mail; aluno aceita; personal passa a ver medições e pode criar
  treinos para esse aluno.
- Aluno redime um código de convite recebido pessoalmente do personal; vínculo fica ativo
  imediatamente.
- Aluno encerra o vínculo; personal perde acesso de leitura aos dados novos do aluno, mas o
  histórico de treinos já criado permanece no banco (não é deletado).

## Limitações

- Um aluno só pode ter vínculo `pending`/`active` com um mesmo profissional por vez, mas nada
  na Fase 1 impede múltiplos profissionais diferentes vinculados ao mesmo aluno simultaneamente
  — isso é intencional (arquitetura já suporta multi-profissional) mas a UI da Fase 1 assume
  um personal principal.
- Não há notificação push/e-mail quando uma solicitação chega — o aluno só vê ao abrir a tela
  "Meu Personal".

## Próximas evoluções

- Notificações (push/e-mail) para solicitações pendentes.
- Suporte de UI para múltiplos profissionais de tipos diferentes (nutricionista,
  fisioterapeuta) vinculados ao mesmo aluno — o schema (`professional_types` extensível,
  `student_professional_links` genérico por `professional_id`) já está preparado para isso.
