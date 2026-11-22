alter table case_study
  add column if not exists translations jsonb not null default '{}',
  add column if not exists characters jsonb not null default '[]',
  add column if not exists devices jsonb not null default '[]',
  add column if not exists practice jsonb not null default '{"start":[],"goal":[]}';

alter table experiment
  add column if not exists translations jsonb not null default '{}',
  add column if not exists materials jsonb not null default '[]',
  add column if not exists steps jsonb not null default '[]',
  add column if not exists safety jsonb not null default '[]';

alter table device add column if not exists translations jsonb not null default '{}';
alter table material add column if not exists translations jsonb not null default '{}';

do $$
declare
  c record;
begin
  for c in
    select * from (values
      ('case_study', 'case_study_translations_check',
        $c$jsonb_typeof(translations) = 'object' and translations - array['fr','vi'] = '{}'::jsonb$c$),
      ('case_study', 'case_study_characters_check', $c$jsonb_typeof(characters) = 'array'$c$),
      ('case_study', 'case_study_devices_check', $c$jsonb_typeof(devices) = 'array'$c$),
      ('case_study', 'case_study_practice_check',
        $c$jsonb_typeof(practice->'start') = 'array' and jsonb_typeof(practice->'goal') = 'array'$c$),
      ('experiment', 'experiment_translations_check',
        $c$jsonb_typeof(translations) = 'object' and translations - array['fr','vi'] = '{}'::jsonb$c$),
      ('experiment', 'experiment_materials_check', $c$jsonb_typeof(materials) = 'array'$c$),
      ('experiment', 'experiment_steps_check', $c$jsonb_typeof(steps) = 'array'$c$),
      ('experiment', 'experiment_safety_check', $c$jsonb_typeof(safety) = 'array'$c$),
      ('device', 'device_translations_check',
        $c$jsonb_typeof(translations) = 'object' and translations - array['fr','vi'] = '{}'::jsonb$c$),
      ('material', 'material_translations_check',
        $c$jsonb_typeof(translations) = 'object' and translations - array['fr','vi'] = '{}'::jsonb$c$)
    ) as v (tbl, name, expr)
  loop
    if not exists (select 1 from pg_constraint where conname = c.name) then
      execute format('alter table %I add constraint %I check (%s)', c.tbl, c.name, c.expr);
    end if;
  end loop;
end $$;

drop table if exists
  case_study_character_translation, case_study_device_translation, case_study_translation, device_translation,
  experiment_material_translation, experiment_step_translation, experiment_safety_translation,
  experiment_translation, material_translation, practice_fact, case_study_character, case_study_device,
  experiment_material, experiment_step, experiment_safety
  cascade;
