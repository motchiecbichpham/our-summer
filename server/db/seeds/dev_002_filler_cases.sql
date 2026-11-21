-- DEVELOPMENT ONLY: filler cases for testing pagination and drafts.
-- 14 published cases (one without devices) and 1 draft. Safe to run more than once.

insert into case_study (
  slug, name, short_description, story_setting, story_problem, story_stakes, mission,
  cover_image_url, cover_image_alt, location_name, country_code, domain, age_group, difficulty,
  estimated_minutes, status, sort_order
)
select
  'filler-case-' || lpad(n::text, 2, '0'),
  'Filler case ' || lpad(n::text, 2, '0'),
  'A placeholder case used to test the list and pagination. It has a longer description so the three-line clamp on the card can be checked properly.',
  'Placeholder setting.',
  'Placeholder problem.',
  'Placeholder stakes.',
  'Placeholder mission.',
  '/images/cases/filler.jpg',
  'Placeholder cover image',
  'Test town',
  'FR',
  (array['smart_home', 'smart_city', 'smart_farm', 'health', 'environment'])[1 + n % 5],
  'secondary',
  1 + n % 3,
  20 + n * 5,
  'published',
  100 + n
from generate_series(1, 14) as n
on conflict (slug) do nothing;

insert into case_study (
  slug, name, short_description, story_setting, story_problem, story_stakes, mission,
  cover_image_url, cover_image_alt, location_name, country_code, domain, age_group, difficulty,
  estimated_minutes, status, sort_order
) values (
  'filler-draft', 'Draft case (must never appear)', 'This case is a draft.', 'Setting.', 'Problem.', 'Stakes.', 'Mission.',
  '/images/cases/filler.jpg', 'Placeholder cover image', 'Test town', 'FR', 'health', 'secondary', 1, 10, 'draft', 0
)
on conflict (slug) do nothing;

-- Give every filler case except 01 between 1 and 7 devices, so "+N more" can be tested.
insert into case_study_device (case_study_id, device_id, position, quantity)
select cs.id, d.id, d.rn, case when d.rn = 1 then 2 else 1 end
from case_study cs
join lateral (
  select id, row_number() over (order by id) as rn
  from device
  order by id
  limit 1 + (substring(cs.slug from '(\d+)$')::int % 7)
) d on true
where cs.slug like 'filler-case-%' and cs.slug <> 'filler-case-01'
on conflict (case_study_id, device_id) do nothing;
