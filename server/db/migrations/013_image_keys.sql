do $$
declare
  key_check constant text :=
    $c$key ~ '^(cover|material/[a-z0-9]+(-[a-z0-9]+)*/(front-right|back-right|back-left|front-left|top|bottom))$'$c$;
  t text;
begin
  foreach t in array array['case_study_image', 'experiment_image'] loop
    if exists (
      select 1 from information_schema.columns
       where table_schema = 'public' and table_name = t and column_name = 'role'
    ) then
      execute format('alter table %I rename column role to key', t);
      execute format('alter table %I drop constraint if exists %I', t, t || '_role_check');
      execute format('alter table %I add constraint %I check (%s)', t, t || '_key_check', key_check);
    end if;
  end loop;

  if to_regclass('public.experiment_material_image') is not null and to_regclass('public.experiment_image') is not null then
    insert into experiment_image (experiment_id, key, content_type, data, created_at, updated_at)
    select i.experiment_id, 'material/' || m.slug || '/' || i.view, i.content_type, i.data, i.created_at, i.updated_at
      from experiment_material_image i
      join material m on m.id = i.material_id
    on conflict (experiment_id, key) do nothing;
    drop table experiment_material_image;
  end if;
end $$;
