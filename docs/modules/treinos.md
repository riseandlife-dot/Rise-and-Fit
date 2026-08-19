# Módulo: Treinos (criar, executar, histórico)

## Objetivo

Permitir que o Personal Trainer crie, edite e duplique planos de treino estruturados em dias e
exercícios prescritos, e que o Aluno visualize e execute esses treinos, registrando carga,
repetições e dor por série.

## Fluxo

**Criação (profissional):**
1. Personal abre a ficha do aluno vinculado → "Novo treino".
2. Preenche título/descrição, adiciona um ou mais dias, e para cada dia adiciona exercícios do
   catálogo com séries/reps/carga/descanso prescritos.
3. `createWorkoutPlan` insere o plano, os dias e os exercícios (inserções sequenciais — ver
   Limitações).
4. Personal pode editar depois (web: tela de edição completa com adicionar/remover dia e
   exercício; mobile: apenas visualizar, duplicar e mudar status — ver Limitações), duplicar
   (`duplicateWorkoutPlan`, clona toda a estrutura com `duplicated_from` apontando pro
   original) ou mudar status (`draft → active → archived`).

**Execução (aluno):**
1. Aluno abre um treino atribuído, escolhe um dia, toca "Iniciar sessão".
2. Tela de sessão pré-popula uma linha por série prescrita (`prescribed_sets`) por exercício.
3. Aluno preenche reps/carga/dor realizados por série e observações gerais.
4. `logWorkoutSession` cria a `workout_sessions` e todas as `workout_exercise_logs` de uma vez.
5. Sessão aparece no histórico do aluno; dor registrada fica visível para o personal (via
   leitura, ele não escreve logs de execução).

## Estrutura

- Web: `app/(trainer)/trainer/students/[studentId]/plans/{new,[planId]/edit}`,
  `app/(student)/student/workouts/{index,[planId],[planId]/session/[dayId]}`.
- Mobile: `app/(trainer)/(tabs)/students/[studentId]/plans/new.tsx`,
  `app/(student)/(tabs)/workouts/{index,[planId]/index,[planId]/session/[dayId]}.tsx`.
- `packages/data/src/services/{workoutPlans,workoutSessions,exercises}.ts`.

## Banco de dados

Ver `supabase/migrations/20260818191250_exercise_catalog.sql`,
`20260818191254_workout_plans_and_structure.sql`,
`20260818191258_workout_execution_logging.sql`.

- `exercise_catalog` — global (`created_by is null`, seedado) + customizado por profissional.
- `workout_plans` → `workout_plan_days` → `workout_plan_exercises` (estrutura do plano,
  prescrição).
- `workout_sessions` → `workout_exercise_logs` (execução real, **por série individual**, não
  agregada por exercício — reflete como treino de força é rastreado na prática).
- Trigger `validate_workout_plan_write` — só o profissional autor, com vínculo `active` no
  momento da escrita, pode criar/editar um plano.
- Trigger `validate_workout_session` — aluno só loga sessão contra um plano/dia que é
  realmente seu; `student_id` sempre carimbado pelo servidor.
- Delete de `workout_plans` só é permitido em `status='draft'` (planos usados viram
  `archived`, nunca são apagados, preservando o histórico de sessões que os referenciam).

## APIs

`packages/data`: `getExerciseCatalog`, `getMyExercises`, `createExercise`,
`getAssignedWorkoutPlans`, `getWorkoutPlanDetail`, `createWorkoutPlan`, `duplicateWorkoutPlan`,
`updateWorkoutPlanStatus`, `updateWorkoutPlanMeta`, `addWorkoutPlanDay`, `deleteWorkoutPlanDay`,
`addWorkoutPlanExercise`, `deleteWorkoutPlanExercise`, `getSessionHistory`, `getSessionDetail`,
`logWorkoutSession`.

## Componentes

- Web: `NewPlanForm`, `PlanMetaForm`, `AddDayForm`, `DayCard`, `AddExerciseForm`,
  `DeleteDayButton`/`DeleteExerciseButton`, `SessionForm`, `PlanActions`.
- Mobile: telas equivalentes com formulários inline (sem componentes extraídos, dado o escopo
  reduzido da edição no mobile).

## Regras de negócio

- Um profissional só cria/edita planos para alunos com vínculo `active` no momento da escrita
  (não basta ter existido no passado).
- Aluno nunca edita a definição de um treino — apenas insere seus próprios
  `workout_exercise_logs`.
- `exercise_id` é desnormalizado em `workout_exercise_logs` para que o histórico de execução
  sobreviva a edições futuras do catálogo ou do plano.

## Casos de uso

- Personal cria um treino de 3 dias (A/B/C) com exercícios do catálogo global.
- Personal duplica o treino do mês anterior para começar um ciclo novo, ajustando cargas.
- Aluno executa o "Dia A", registra dor 6/10 num exercício — personal vê isso na próxima
  consulta ao histórico do aluno (leitura), mesmo sem um sistema de notificação dedicado.

## Limitações

- **Sem transação atômica**: `createWorkoutPlan`, `duplicateWorkoutPlan` e
  `logWorkoutSession` fazem inserções sequenciais via `supabase-js`, não uma única transação
  de banco. Uma falha no meio do processo pode deixar dados parciais (ex: plano criado sem
  todos os dias). Aceitável na Fase 1; revisar como RPC transacional se isso causar problemas
  reais.
- **Edição completa só no web**: o mobile permite criar, duplicar e mudar status de um plano,
  mas não editar dias/exercícios de um plano já existente (isso existe no web via
  `plans/[planId]/edit`). Trade-off deliberado de escopo para a Fase 1.
- Sem contestação de exercício ou solicitação formal de adaptação como entidade própria — o
  aluno comunica isso registrando `notes`/`pain_level` na execução; o módulo de Comunicação
  (fora do escopo desta fase) tratará isso de forma mais rica no futuro.
- Sem reordenação drag-and-drop de dias/exercícios — `order_index` é definido na criação.

## Próximas evoluções

- RPC transacional para criação/duplicação de plano.
- Edição completa de plano no mobile.
- Reordenação de dias/exercícios.
- Entidade dedicada de solicitação de adaptação/contestação, integrada ao módulo de
  Comunicação (Fase futura).
