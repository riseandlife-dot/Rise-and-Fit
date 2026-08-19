# Módulo: Integração Strava

## Objetivo

Permitir que o aluno conecte sua conta Strava ao Rise and Life e importe automaticamente
corridas, pedaladas e outras atividades (tempo, distância, frequência cardíaca, calorias),
sem que o aluno precise digitar nada manualmente.

## Fluxo

1. Aluno acessa "Integrações" → "Conectar com Strava".
2. App gera um `state` aleatório (proteção CSRF), grava num cookie `httpOnly` de curta duração
   e redireciona para a tela de autorização do Strava (`/api/strava/authorize`).
3. Aluno aprova (ou recusa) o acesso no site do Strava.
4. Strava redireciona de volta para `/api/strava/callback?code=...&state=...`.
5. App valida que o `state` recebido bate com o do cookie (senão, aborta — indício de CSRF).
6. App troca o `code` pelo par `access_token`/`refresh_token` (chamada servidor-a-servidor,
   nunca exposta ao navegador) e salva em `strava_connections`.
7. Aluno pode clicar em "Sincronizar agora" a qualquer momento: o app garante um token válido
   (renovando via `refresh_token` se expirado) e busca as atividades recentes na API do Strava,
   gravando/atualizando em `strava_activities`.
8. Aluno pode "Desconectar" a qualquer momento, apagando a conexão (as atividades já importadas
   permanecem no histórico).

## Estrutura

- `apps/web/lib/strava.ts` — client OAuth/API do Strava, **server-only** (nunca importar de um
  Client Component; usa `STRAVA_CLIENT_SECRET`).
- `apps/web/app/api/strava/authorize/route.ts` — inicia o fluxo OAuth (state + redirect).
- `apps/web/app/api/strava/callback/route.ts` — recebe o retorno do Strava, troca o código,
  salva a conexão.
- `apps/web/app/(student)/student/integrations/{page,actions,StravaButtons}.tsx` — UI de
  conectar/sincronizar/desconectar e lista de atividades recentes.
- `packages/data/src/services/strava.ts` — leitura/escrita de `strava_connections` e
  `strava_activities`.

## Banco de dados

Ver `supabase/migrations/20260819014304_strava_integration.sql`.

- `strava_connections` — uma linha por aluno (`student_id unique`), com `access_token`,
  `refresh_token`, `expires_at`. **RLS: só o próprio aluno pode ler/escrever essa tabela** —
  diferente de todas as outras, aqui não existe policy alguma para o profissional, porque os
  tokens permitiriam agir como o aluno na API do Strava.
- `strava_activities` — uma linha por atividade (`strava_activity_id unique`, usado como chave
  de upsert). RLS: aluno tem CRUD nas próprias; profissional vinculado tem SELECT (mesma regra
  de visibilidade de `body_measurements`/treinos).
- Triggers carimbam `student_id` a partir da sessão autenticada nas duas tabelas (defesa em
  profundidade, além do valor já enviado explicitamente pelo código — necessário porque
  `INSERT ... ON CONFLICT` exige que a coluna do conflito já venha no payload, não dá pra
  confiar só no trigger nesse caso).

## APIs

Externas (Strava): `GET /oauth/authorize`, `POST /oauth/token` (troca e renovação),
`GET /api/v3/athlete/activities`. Escopo solicitado: `activity:read_all` (somente leitura —
o app nunca escreve nada na conta Strava do aluno).

Internas: `packages/data` — `getStravaConnection`, `saveStravaConnection`, `disconnectStrava`,
`getStravaActivities`, `upsertStravaActivities`.

## Componentes

`SyncButton` e `DisconnectButton` (Client Components) na página de Integrações; o botão
"Conectar com Strava" é um link simples (`<a href="/api/strava/authorize">`), não um botão
JS — o fluxo OAuth exige navegação de página inteira, não pode ser um `fetch`.

## Regras de negócio

- Tokens do Strava nunca são lidos/escritos a partir do navegador — todo o fluxo (troca,
  renovação, chamada à API de atividades) roda em código server-only (Route Handlers e Server
  Actions do Next.js).
- `state` com validação de CSRF é obrigatório no callback; sem ele (ou se não bater), a conexão
  é abortada.
- Sincronização é manual (botão "Sincronizar agora") nesta fase — não há job agendado nem
  webhook do Strava configurado ainda.

## Casos de uso

- Aluno corredor conecta o Strava uma vez e, a cada treino externo, sincroniza manualmente pra
  trazer a atividade pro histórico do Rise and Life.
- Aluno desconecta o Strava; atividades já sincronizadas continuam visíveis, mas nada de novo é
  importado até reconectar.

## Limitações

- Sem sincronização automática/agendada — depende do aluno clicar em "Sincronizar agora".
- Sem suporte a webhook do Strava (que notificaria o app em tempo real quando uma nova
  atividade é registrada) — ficaria para uma evolução futura.
- Busca sempre as ~50 atividades mais recentes a cada sync (sem cursor incremental por data) —
  simples e suficiente para Fase 1, mas reprocessa atividades já sincronizadas a cada chamada
  (o upsert por `strava_activity_id` evita duplicar, só reescreve).
- Implementado apenas no **web**; o app mobile ainda não tem o fluxo de conexão (OAuth em
  mobile normalmente usa `expo-web-browser`/`expo-auth-session` com deep link de retorno em vez
  de um Route Handler — arquitetura diferente da usada aqui).
- Sem suporte a Samsung Health nesta fase — ao contrário do Strava, não existe uma API
  REST/OAuth pública para isso; o caminho viável é o SDK nativo do Samsung Health ou o Health
  Connect do Android, o que exige sair do Expo Go para um dev client customizado e é uma frente
  de trabalho separada (ver decisão registrada na sessão de implementação).

## Próximas evoluções

- Sincronização automática (job agendado ou webhook do Strava).
- Fluxo de conexão no mobile via `expo-auth-session`.
- Mostrar atividades do Strava também na visão do treino/dashboard do aluno (hoje só aparecem
  na própria página de Integrações).
- Avaliar Health Connect (Android) como caminho para Samsung Health / Google Fit.
