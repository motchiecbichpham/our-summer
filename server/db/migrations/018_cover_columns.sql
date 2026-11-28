-- Images live with what they show (docs/data-model/images.md): a case study's or an experiment's cover in its own row.
-- The flat views of a lab object are not stored: the server draws them from hub_device.model. Replaces
-- case_study_image and experiment_image (and the short-lived hub_device_image). Safe to run twice: columns use
-- `if not exists`, the copy runs only while the old tables are still there, and the drops use `if exists`.

do $$
declare t text;
begin
  foreach t in array array['case_study', 'experiment'] loop
    execute format('alter table %I add column if not exists cover_image bytea', t);
    execute format('alter table %I add column if not exists cover_image_type text', t);
    execute format(
      'alter table %I add column if not exists cover_image_sha256 text
         generated always as (encode(sha256(cover_image), ''hex'')) stored', t);
    execute format('alter table %I drop constraint if exists %I', t, t || '_cover_image_check');
    execute format(
      $c$alter table %I add constraint %I check (
         (cover_image is null) = (cover_image_type is null)
         and (cover_image is null or octet_length(cover_image) between 1 and 2097152)
         and (cover_image_type is null
              or cover_image_type in ('image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'))
       )$c$, t, t || '_cover_image_check');
  end loop;
end $$;

do $$
begin
  if to_regclass('public.case_study_image') is not null then
    update case_study cs set cover_image = i.data, cover_image_type = i.content_type
      from case_study_image i
     where i.case_study_id = cs.id and i.key = 'cover' and cs.cover_image is null;
    drop table case_study_image;
  end if;

  if to_regclass('public.experiment_image') is not null then
    update experiment e set cover_image = i.data, cover_image_type = i.content_type
      from experiment_image i
     where i.experiment_id = e.id and i.key = 'cover' and e.cover_image is null;
    drop table experiment_image;
  end if;
end $$;

-- Material views were drawings of the hub model; they are drawn from it now.
drop table if exists hub_device_image;
