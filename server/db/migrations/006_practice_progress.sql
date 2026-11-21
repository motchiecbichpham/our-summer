-- Which case studies each student has started or finished. See docs/specs/practice.md.
-- Safe to run more than once.

create table if not exists case_study_progress (
  user_id integer not null references app_user (id) on delete cascade,
  case_study_id integer not null references case_study (id) on delete cascade,
  status text not null check (status in ('in_progress', 'finished')),
  started_at timestamptz not null default now(),
  last_opened_at timestamptz not null default now(),
  finished_at timestamptz,
  primary key (user_id, case_study_id),
  -- finished_at is set exactly when the case is finished.
  constraint case_study_progress_finished_at_check
    check ((status = 'finished') = (finished_at is not null))
);

create index if not exists case_study_progress_user_opened_idx
  on case_study_progress (user_id, last_opened_at desc);

create index if not exists case_study_progress_case_idx
  on case_study_progress (case_study_id);
