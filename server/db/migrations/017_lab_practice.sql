-- The virtual lab (docs/specs/experiment-practice.md). Following one table per content object, a material's lab
-- properties live in `material.lab` and an experiment's shelf, goal and reactions in `experiment.practice`, both jsonb.
-- Safe to run twice: columns use `if not exists`, checks are dropped and added again with the same definition.

alter table material add column if not exists lab jsonb;

alter table material drop constraint if exists material_lab_check;
-- 2026-11-24: `lab.model` became `lab.hub_device`, always the slug of the Device Hub object the bench draws (the
-- tools and containers used to be built in code under their own keys).
update material
   set lab = (lab - 'model') || jsonb_build_object('hub_device',
         case lab->>'model' when 'bottle' then 'bottle-or-cup' when 'plate' then 'shallow-plate' else lab->>'model' end)
 where lab ? 'model';
-- Each part is wrapped in coalesce(…, false): a missing key gives null, and a check passes on null.
alter table material add constraint material_lab_check check (
  lab is null or coalesce(
    jsonb_typeof(lab) = 'object'
    and jsonb_typeof(lab->'roles') = 'array'
    and jsonb_array_length(lab->'roles') > 0
    and (lab->'roles') <@ '["substance","container","measure","surface","stirrer"]'::jsonb
    and jsonb_typeof(lab->'hub_device') = 'string'
    and jsonb_typeof(lab->'description') = 'string'
    and char_length(lab->>'description') between 1 and 200
    and (
      not (lab->'roles') ? 'substance'
      or coalesce(lab->>'form' in ('powder', 'liquid', 'gel', 'solid')
          and lab->>'unit' in ('tbsp', 'tsp', 'drop', 'squirt', 'splash', 'piece'), false)
    )
    and (
      not (lab->'roles') ? 'container'
      or coalesce(jsonb_typeof(lab->'capacity') = 'number' and (lab->>'capacity')::numeric > 0, false)
    )
    and (
      coalesce(jsonb_typeof(lab->'colour_token'), 'null') = 'null'
      or lab->>'colour_token' ~ '^--color-3d-[a-z0-9-]+$'
    ),
    false
  )
);

alter table experiment
  add column if not exists practice jsonb not null default '{"items":[],"start":[],"goal":[],"reactions":[]}';

alter table experiment drop constraint if exists experiment_practice_check;
alter table experiment add constraint experiment_practice_check check (
  jsonb_typeof(practice) = 'object'
  and jsonb_typeof(practice->'items') = 'array'
  and jsonb_typeof(practice->'start') = 'array'
  and jsonb_typeof(practice->'goal') = 'array'
  and jsonb_typeof(practice->'reactions') = 'array'
  and not jsonb_path_exists(practice, '$.goal[*] ? (@.max_units < @.min_units)')
  and not jsonb_path_exists(practice, '$.goal[*] ? (@.min_units < 1)')
);

create table if not exists experiment_progress (
  user_id integer not null references app_user (id) on delete cascade,
  experiment_id integer not null references experiment (id) on delete cascade,
  status text not null check (status in ('in_progress', 'finished')),
  started_at timestamptz not null default now(),
  last_opened_at timestamptz not null default now(),
  finished_at timestamptz,
  bench jsonb,
  bench_version integer not null default 0 check (bench_version >= 0),
  active_seconds integer not null default 0 check (active_seconds >= 0),
  last_tick_at timestamptz,
  mistakes integer not null default 0 check (mistakes >= 0),
  attempt smallint not null default 1 check (attempt >= 1),
  attempt_finished_at timestamptz,
  best_seconds integer check (best_seconds is null or best_seconds >= 0),
  primary key (user_id, experiment_id),
  constraint experiment_progress_finished_at_check check ((status = 'finished') = (finished_at is not null))
);

create index if not exists experiment_progress_user_opened_idx on experiment_progress (user_id, last_opened_at desc);
create index if not exists experiment_progress_experiment_idx on experiment_progress (experiment_id);
