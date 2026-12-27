-- Active study time by moment (docs/specs/mobile-achievements.md, FR-2). Safe to run twice.
-- One row per student and quarter of an hour (UTC), not per day: a day depends on the phone's time zone, and every
-- zone's midnight falls on a quarter of an hour. Restarting an attempt or removing its content never touches it.
create table if not exists study_time (
  user_id integer not null references app_user (id) on delete cascade,
  slot timestamptz not null,
  seconds integer not null check (seconds > 0),
  primary key (user_id, slot)
);
