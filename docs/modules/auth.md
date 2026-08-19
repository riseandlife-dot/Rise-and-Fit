# Módulo: Autenticação e Cadastro

## Objetivo

Permitir que Alunos e Personal Trainers criem uma conta, façam login e tenham um perfil
(`profiles` + extensão por role) criado automaticamente no banco, sem exigir nenhuma etapa
manual de "criação de perfil" separada do cadastro.

## Fluxo

1. Usuário escolhe "Sou aluno" ou "Sou personal" e preenche nome, e-mail e senha.
2. App chama `supabase.auth.signUp` com `options.data = { role, full_name }`.
3. Trigger `handle_new_user` (banco) cria a linha em `profiles` e o stub correspondente em
   `student_profiles` ou `professional_profiles`.
4. Supabase Auth envia e-mail de confirmação (comportamento padrão do projeto). App mostra a
   tela "Confirme seu e-mail".
5. Usuário confirma o e-mail (link abre `/auth/callback` no web, que troca o código PKCE pela
   sessão; no mobile a sessão é detectada automaticamente pelo listener de auth state).
6. No primeiro login, `onboarding_completed = false` na extensão do perfil → app redireciona
   para a tela de onboarding (dados físicos/objetivos para aluno; bio/certificações para
   personal).
7. Ao concluir o onboarding, `onboarding_completed` vira `true` e o usuário é levado ao
   dashboard/área principal do seu papel.
8. Login subsequente: `supabase.auth.signInWithPassword`, sessão persistida via cookies
   (`@supabase/ssr`, web) ou AsyncStorage (mobile).

## Estrutura

- Web: `app/(auth)/{login,signup/student,signup/professional,confirm-email}`,
  `app/auth/callback/route.ts`, `middleware.ts` (gate de sessão + role + onboarding),
  `lib/supabase/{client,server}.ts`.
- Mobile: `app/(auth)/{login,signup-student,signup-professional,confirm-email}.tsx`,
  `lib/supabase.ts`, `lib/auth-context.tsx` (equivalente ao middleware do web, mas client-side).

## Banco de dados

- `profiles` — role (`student|professional|admin`), dados básicos. RLS: SELECT/UPDATE apenas
  da própria linha (mais SELECT cross-role definido no módulo de Vínculo).
- `student_profiles` / `professional_profiles` — extensão 1:1, incluindo
  `onboarding_completed boolean`.
- Trigger `handle_new_user` (`SECURITY DEFINER`) em `auth.users AFTER INSERT`.
- Trigger `prevent_role_change` impede alterar `profiles.role` após a criação.

Ver `supabase/migrations/20260818191234_profiles_and_roles.sql` e
`20260818191238_student_and_professional_profiles.sql`.

## APIs

Nenhuma API REST própria — uso direto do Supabase Auth (`signUp`, `signInWithPassword`,
`signOut`, `exchangeCodeForSession`) e das tabelas via `packages/data/src/services/profiles.ts`
(`getMyProfile`, `getMyStudentProfile`, `updateMyStudentProfile`, `getMyProfessionalProfile`,
`updateMyProfessionalProfile`).

## Componentes

- Web: `SignUpForm`, formulários de onboarding (`student/onboarding`, `trainer/onboarding`).
- Mobile: `TextField`, `PrimaryButton`, `SignUpScreen` (compartilhado entre aluno/personal).

## Regras de negócio

- Role é definida apenas no cadastro e é imutável depois (trigger de banco, não só validação
  de UI).
- Toda escrita em `profiles`/`*_profiles` fora do trigger de signup é `UPDATE`, nunca `INSERT`
  — não existe policy de INSERT para clientes.
- `onboarding_completed` é a fonte da verdade de "perfil completo", não uma inferência sobre
  quais campos estão preenchidos.

## Casos de uso

- Aluno se cadastra, confirma e-mail, completa onboarding, acessa o dashboard.
- Personal se cadastra, confirma e-mail, completa onboarding (inclui gerar seu código de
  convite via trigger de `professional_profiles`), acessa a lista de alunos.

## Limitações

- Login social (Google, Apple) não implementado — apenas e-mail/senha.
- Não há fluxo de "esqueci minha senha" implementado na Fase 1 (Supabase Auth suporta, mas a
  tela/rota não foi construída ainda).
- Perfil "admin" existe apenas como valor de `role` reservado no banco; não há cadastro,
  tabelas ou telas de admin nesta fase.

## Próximas evoluções

- Recuperação de senha.
- Login social.
- Módulo de Configurações de conta (trocar e-mail, senha, exclusão de conta).
- Perfil Admin completo (Fase futura, conforme visão do produto).
