# Rise and Life

Plataforma que conecta Alunos a profissionais de saúde e performance (Personal Trainers na Fase 1; Nutricionistas, Fisioterapeutas e Médicos do Esporte no futuro). O aluno é o centro de todas as informações do sistema.

## Status

**Fase 1 em desenvolvimento**: Cadastro/Auth, Vínculo Aluno-Personal, Treinos (criar/executar), Dashboard de evolução.

Visão completa do produto e padrões de qualidade: ver `docs/modules/` (um documento por módulo) e o histórico de decisões de arquitetura no plano de implementação.

## Stack

- **Monorepo:** pnpm workspaces + Turborepo
- **Web:** Next.js (App Router) + TypeScript
- **Mobile:** Expo (Expo Router) + TypeScript
- **Backend:** Supabase (PostgreSQL, Auth, Storage, Realtime, Row Level Security)
- **Validação:** Zod
- **Lint/format:** ESLint (flat config) + Prettier

## Estrutura

```
apps/
  web/         Next.js App Router
  mobile/      Expo Router
packages/
  types/       Database type + schemas Zod compartilhados
  data/        Client factory do Supabase + camada de serviço/RPC compartilhada
supabase/
  migrations/  Migrations SQL versionadas (schema + RLS + triggers + RPCs)
docs/
  modules/     Documentação por módulo (objetivo, fluxo, banco, regras de negócio, etc.)
```

## Setup

Pré-requisitos: Node >= 20. O pnpm é gerenciado via `packageManager` no `package.json` (use `corepack` ou `npx pnpm` se o corepack não puder instalar globalmente no seu ambiente).

```bash
npx pnpm install
```

### Variáveis de ambiente

Copie `.env.example` e preencha com as credenciais do seu projeto Supabase:

```bash
cp .env.example apps/web/.env.local
cp .env.example apps/mobile/.env
```

### Banco de dados (Supabase)

```bash
npx supabase init        # se ainda não inicializado
npx supabase start       # requer Docker
npx supabase db reset    # aplica todas as migrations em supabase/migrations
npx supabase gen types typescript --local > packages/types/src/database.generated.ts
```

### Desenvolvimento

```bash
npx pnpm dev             # roda web + mobile em paralelo via Turborepo
npx pnpm --filter web dev
npx pnpm --filter mobile dev
```

### Qualidade

```bash
npx pnpm lint
npx pnpm typecheck
npx pnpm build
npx pnpm format:check
```

## Convenções de Git

- `main`: branch estável.
- Branches de feature: `feature/<modulo>-<descricao>` (ex: `feature/treinos-execucao-sessao`).
- Commits descritivos seguindo [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).

## Segurança

- Toda regra de acesso a dados é aplicada via **Row Level Security** no Postgres — nunca confiar apenas em checagem no client.
- Vínculo aluno-profissional nunca é inserido diretamente pelo client; passa por RPCs `SECURITY DEFINER` (`request_student_link`, `redeem_invite_code`) para não vazar o diretório de usuários.
- Validação de entrada com Zod em `packages/types` antes de qualquer escrita no banco.
- Chaves sensíveis (`SUPABASE_SERVICE_ROLE_KEY`) só existem no ambiente de servidor, nunca expostas ao client.
