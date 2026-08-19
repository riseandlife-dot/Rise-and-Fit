-- Small starter exercise catalog, global (created_by = null). Applied after
-- migrations by `supabase db reset`. Not exhaustive — professionals can add
-- their own exercises from the app.

insert into public.exercise_catalog (name, muscle_group, equipment, description) values
  ('Agachamento livre', 'Pernas', 'Barra', 'Agachamento com barra livre nas costas.'),
  ('Supino reto', 'Peito', 'Barra', 'Supino reto com barra no banco plano.'),
  ('Levantamento terra', 'Posterior de coxa/Costas', 'Barra', 'Levantamento terra convencional.'),
  ('Puxada frontal', 'Costas', 'Polia', 'Puxada na polia alta com pegada pronada.'),
  ('Desenvolvimento com halteres', 'Ombros', 'Halteres', 'Desenvolvimento militar sentado com halteres.'),
  ('Rosca direta', 'Bíceps', 'Barra', 'Rosca bíceps em pé com barra reta.'),
  ('Tríceps na polia', 'Tríceps', 'Polia', 'Extensão de tríceps na polia alta com corda.'),
  ('Leg press 45°', 'Pernas', 'Máquina', 'Leg press na máquina 45 graus.'),
  ('Prancha abdominal', 'Core', 'Peso corporal', 'Prancha isométrica ventral.'),
  ('Corrida na esteira', 'Cardio', 'Esteira', 'Corrida contínua em ritmo constante.')
on conflict do nothing;
