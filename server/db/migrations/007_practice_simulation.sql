-- The case simulation (the mission): the output photo, the start and goal facts of each case,
-- and the student's board, time and mistakes. See docs/specs/practice-simulation.md.
-- Safe to run more than once.

-- ---------- The photo of the finished build ----------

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

alter table case_study_translation add column if not exists output_image_alt text
  check (output_image_alt is null or char_length(output_image_alt) between 1 and 200);

-- ---------- Start and goal facts ----------

create table if not exists practice_fact (
  id integer generated always as identity primary key,
  case_study_id integer not null references case_study (id) on delete cascade,
  role text not null check (role in ('start', 'goal')),
  action text not null check (action in (
    'connect', 'connect_cable', 'connect_wire', 'plug_in', 'insert', 'attach', 'mount', 'secure', 'tighten', 'push'
  )),
  subject_device_id integer not null,
  subject_instance smallint not null default 1 check (subject_instance >= 1),
  subject_anchor text check (subject_anchor is null or subject_anchor ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- The target is a device of the case, or a scenery part of the kit (e.g. the module panel).
  target_device_id integer,
  target_scenery text check (target_scenery is null or target_scenery ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  target_instance smallint check (target_instance is null or target_instance >= 1),
  target_anchor text check (target_anchor is null or target_anchor ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- Both devices must be devices of the case.
  foreign key (case_study_id, subject_device_id)
    references case_study_device (case_study_id, device_id) on delete cascade,
  foreign key (case_study_id, target_device_id)
    references case_study_device (case_study_id, device_id) on delete cascade,
  constraint practice_fact_target_check check (
    case
      when action in ('connect', 'connect_cable', 'connect_wire', 'plug_in', 'insert', 'attach', 'mount')
        then num_nonnulls(target_device_id, target_scenery) = 1 and target_anchor is not null
      else target_device_id is null and target_scenery is null
        and target_instance is null and target_anchor is null
    end
  )
);

create unique index if not exists practice_fact_unique_idx on practice_fact (
  case_study_id, role, action, subject_device_id, subject_instance, coalesce(subject_anchor, ''),
  coalesce(target_device_id, 0), coalesce(target_scenery, ''), coalesce(target_instance, 1), coalesce(target_anchor, '')
);

create index if not exists practice_fact_case_idx on practice_fact (case_study_id, role);

-- ---------- The student's board, time and mistakes ----------

alter table case_study_progress
  add column if not exists board jsonb,
  add column if not exists board_version integer not null default 0 check (board_version >= 0),
  add column if not exists active_seconds integer not null default 0 check (active_seconds >= 0),
  add column if not exists last_tick_at timestamptz,
  add column if not exists mistakes integer not null default 0 check (mistakes >= 0),
  add column if not exists attempt smallint not null default 1 check (attempt >= 1),
  add column if not exists attempt_finished_at timestamptz,
  add column if not exists best_seconds integer check (best_seconds is null or best_seconds >= 0);
