alter table case_study add column if not exists output_image_url text;
alter table case_study add column if not exists output_image_alt text
  check (output_image_alt is null or char_length(output_image_alt) between 1 and 200);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'case_study_output_image_alt_check') then
    alter table case_study add constraint case_study_output_image_alt_check
      check (output_image_url is null or output_image_alt is not null);
  end if;
end $$;

alter table case_study_progress
  add column if not exists board jsonb,
  add column if not exists board_version integer not null default 0 check (board_version >= 0),
  add column if not exists active_seconds integer not null default 0 check (active_seconds >= 0),
  add column if not exists last_tick_at timestamptz,
  add column if not exists mistakes integer not null default 0 check (mistakes >= 0),
  add column if not exists attempt smallint not null default 1 check (attempt >= 1),
  add column if not exists attempt_finished_at timestamptz,
  add column if not exists best_seconds integer check (best_seconds is null or best_seconds >= 0);
