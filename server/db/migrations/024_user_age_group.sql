-- A student's age range, asked at sign-up (docs/specs/home-onboarding.md). Null for accounts made before it.
alter table app_user add column if not exists age_group text;
alter table app_user drop constraint if exists app_user_age_group_check;
alter table app_user add constraint app_user_age_group_check
  check (age_group is null or age_group in ('primary', 'secondary', 'high_school'));
