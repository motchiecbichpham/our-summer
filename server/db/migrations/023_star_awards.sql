-- Summer Stars, levels and the toy box (docs/specs/achievements.md).

-- The toy shelf holds the level badges. 015 lists it too, because that file runs again on every migrate.
alter table hub_category drop constraint if exists hub_category_shelf_check;
alter table hub_category add constraint hub_category_shelf_check check (shelf in ('iot', 'lab', 'toy'));

-- One row per award. The primary key is the guard against double awards (inserts use `on conflict do nothing`).
-- No foreign key to the content, on purpose: a student keeps their stars when a lab is removed.
create table if not exists star_award (
  user_id integer not null references app_user (id) on delete cascade,
  content_kind text not null check (content_kind in ('case', 'experiment')),
  content_slug text not null check (content_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  award text not null check (award in ('first', 'clean', 'faster-1', 'faster-2', 'faster-3')),
  stars integer not null check (stars > 0),
  awarded_at timestamptz not null default now(),
  backfilled boolean not null default false,
  primary key (user_id, content_kind, content_slug, award)
);
create index if not exists star_award_user_time_idx on star_award (user_id, awarded_at desc);

-- The 8 levels. The toy's name is its hub_device name; this holds the threshold and the line.
create table if not exists star_level (
  level smallint primary key check (level between 1 and 8),
  min_stars integer not null unique check (min_stars >= 0),
  hub_device_id integer not null references hub_device (id) on delete restrict,
  tagline text not null check (char_length(tagline) between 1 and 80),
  translations jsonb not null default '{}' check (
    jsonb_typeof(translations) = 'object' and translations - array['fr','vi'] = '{}'::jsonb
  )
);

-- Backfill: what existing students already earned. Never celebrated, safe to run again.
insert into star_award (user_id, content_kind, content_slug, award, stars, awarded_at, backfilled)
select p.user_id, 'case', cs.slug, 'first', 150, p.finished_at, true
  from case_study_progress p join case_study cs on cs.id = p.case_study_id
 where p.finished_at is not null
on conflict do nothing;

insert into star_award (user_id, content_kind, content_slug, award, stars, awarded_at, backfilled)
select p.user_id, 'experiment', e.slug, 'first', 100, p.finished_at, true
  from experiment_progress p join experiment e on e.id = p.experiment_id
 where p.finished_at is not null
on conflict do nothing;

insert into star_award (user_id, content_kind, content_slug, award, stars, awarded_at, backfilled)
select p.user_id, 'case', cs.slug, 'clean', 50, p.attempt_finished_at, true
  from case_study_progress p join case_study cs on cs.id = p.case_study_id
 where p.attempt_finished_at is not null and p.mistakes = 0
on conflict do nothing;

insert into star_award (user_id, content_kind, content_slug, award, stars, awarded_at, backfilled)
select p.user_id, 'experiment', e.slug, 'clean', 50, p.attempt_finished_at, true
  from experiment_progress p join experiment e on e.id = p.experiment_id
 where p.attempt_finished_at is not null and p.mistakes = 0
on conflict do nothing;
