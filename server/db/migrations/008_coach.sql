-- The mission coach. See docs/specs/practice-coach.md.
-- Safe to run more than once.

-- A student can turn the coach off; it follows them across devices.
alter table app_user add column if not exists coach_enabled boolean not null default true;
