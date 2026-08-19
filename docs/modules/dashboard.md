# Módulo: Dashboard de Evolução

## Objetivo

Dar ao aluno uma visão da própria evolução corporal ao longo do tempo, e dar ao personal a
mesma visão (somente leitura) para cada aluno vinculado.

## Fluxo

1. Aluno (ou personal, na ficha do aluno) registra uma medição: peso, % de gordura, e
   circunferências (cintura, quadril, peito, braço, coxa, panturrilha) numa data.
2. Medições acumuladas alimentam o dashboard: estatísticas (peso atual, peso inicial) e um
   gráfico de evolução do peso ao longo do tempo.
3. Personal acessa a mesma visão a partir da ficha do aluno, sem poder editar medições que o
   próprio aluno registrou (só as que ele mesmo, personal, registrou — ver Regras de negócio).

## Estrutura

- Web: `app/(student)/student/{dashboard,measurements,measurements/new}`,
  `app/(trainer)/trainer/students/[studentId]` (seção "Evolução" + `AddMeasurementForm`),
  `components/WeightChart.tsx` (SVG inline, sem dependência de biblioteca de gráficos).
- Mobile: `app/(student)/(tabs)/{dashboard,measurements/index,measurements/new}.tsx`,
  `app/(trainer)/(tabs)/students/[studentId]/index.tsx`,
  `components/WeightBars.tsx` (barras via flexbox, mesma lógica sem dependência de gráfico).

## Banco de dados

Tabela `body_measurements` (ver `supabase/migrations/20260818191246_body_measurements.sql`):
colunas numéricas explícitas (não `jsonb`) para permitir agregação/gráfico direto.

- `recorded_by` — carimbado pelo servidor (trigger `stamp_body_measurement_recorder`), nunca
  aceito do cliente; identifica se foi o aluno ou o profissional que registrou.
- RLS: aluno tem CRUD total sobre suas próprias medições; profissional pode inserir/ler apenas
  enquanto o vínculo estiver `active`, e só pode editar/apagar as entradas que ele mesmo
  registrou (nunca as do aluno).

## APIs

`packages/data/src/services/measurements.ts`: `getStudentMeasurements`,
`createBodyMeasurement`, `deleteBodyMeasurement`.

## Componentes

- `WeightChart` (web, SVG) / `WeightBars` (mobile, flexbox) — ambos exigem ao menos 2 pontos
  para desenhar; com menos que isso mostram uma mensagem em vez de um gráfico vazio.
- `Stat` (web) — cartões de peso atual/inicial/nº de medições.

## Regras de negócio

- Uma medição só é editável/apagável por quem a registrou (aluno sempre pode editar a própria
  linha mesmo se `recorded_by` for o profissional — regra intencional: o dado é sobre o corpo
  do aluno, ele tem a palavra final).
- Profissional só vê/registra medições enquanto o vínculo estiver `active` — ao encerrar o
  vínculo, ele perde acesso a medições futuras (as já lidas na sessão atual não são "revogadas"
  retroativamente, mas uma nova consulta ao banco já respeita a RLS).

## Casos de uso

- Aluno registra peso semanalmente e acompanha a curva de evolução no próprio dashboard.
- Personal faz uma avaliação presencial, registra as medidas na ficha do aluno.

## Limitações

- Gráfico mostra apenas peso ao longo do tempo — não plota % de gordura ou circunferências
  (dados existem no banco, mas a Fase 1 não constrói visualização para eles).
- Sem fotos de evolução corporal nesta fase (mencionado na visão do produto como parte do
  perfil do aluno, mas fora do escopo dos 4 itens da Fase 1 — Storage não foi configurado
  ainda).
- Sem exportação/relatório em PDF da evolução.

## Próximas evoluções

- Gráficos adicionais (composição corporal, circunferências).
- Upload de fotos de evolução via Supabase Storage (parte do perfil do aluno na visão maior do
  produto).
- Comparação lado a lado entre períodos.
