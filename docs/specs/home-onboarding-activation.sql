-- Activation for Home onboarding (docs/specs/home-onboarding.md, "Measuring activation"): the share of students
-- who signed up in the last 30 days and started any case study or experiment within a day of signing up.
-- Counts any started item, not only the suggested one; close enough while Home shows one suggestion.
-- Read-only: run it by hand with psql against the database. Not used by the app.
select count(*) filter (where started) * 1.0 / nullif(count(*), 0) as activation_rate
from (
  select u.id, exists (
    select 1 from experiment_progress p where p.user_id = u.id and p.started_at < u.created_at + interval '1 day'
    union all
    select 1 from case_study_progress p where p.user_id = u.id and p.started_at < u.created_at + interval '1 day'
  ) as started
  from app_user u
  where u.created_at > now() - interval '30 days'
    and not u.is_admin
) t;
