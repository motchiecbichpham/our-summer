-- Case study data model. See docs/data-model/case-study.md.
-- Safe to run more than once.

create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists case_study (
  id integer generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 80),
  short_description text not null check (char_length(short_description) between 1 and 240),
  story_setting text not null check (char_length(story_setting) between 1 and 1000),
  story_problem text not null check (char_length(story_problem) between 1 and 1000),
  story_stakes text not null check (char_length(story_stakes) between 1 and 500),
  real_world_note text check (real_world_note is null or char_length(real_world_note) between 1 and 500),
  mission text not null check (char_length(mission) between 1 and 300),
  cover_image_url text not null,
  cover_image_alt text not null,
  location_name text not null,
  country_code char(2) not null check (country_code ~ '^[A-Z]{2}$'),
  domain text not null check (domain in ('smart_home', 'smart_city', 'smart_farm', 'health', 'environment')),
  age_group text not null check (age_group in ('primary', 'secondary', 'high_school')),
  difficulty smallint not null check (difficulty between 1 and 3),
  estimated_minutes smallint not null check (estimated_minutes > 0),
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists case_study_listing_idx on case_study (status, sort_order, id);

drop trigger if exists case_study_set_updated_at on case_study;
create trigger case_study_set_updated_at before update on case_study
  for each row execute function set_updated_at();

create table if not exists case_study_character (
  id integer generated always as identity primary key,
  case_study_id integer not null references case_study (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  role text not null check (char_length(role) between 1 and 80),
  description text check (description is null or char_length(description) between 1 and 300),
  avatar_url text,
  position smallint not null
);

create index if not exists case_study_character_case_idx on case_study_character (case_study_id, position);

create table if not exists device (
  id integer generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 60),
  kind text not null check (kind in ('sensor', 'actuator', 'controller', 'connectivity')),
  short_description text not null check (char_length(short_description) between 1 and 160),
  icon text,
  model_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists device_set_updated_at on device;
create trigger device_set_updated_at before update on device
  for each row execute function set_updated_at();

create table if not exists case_study_device (
  case_study_id integer not null references case_study (id) on delete cascade,
  device_id integer not null references device (id) on delete restrict,
  position smallint not null,
  quantity smallint not null default 1 check (quantity >= 1),
  purpose text check (purpose is null or char_length(purpose) between 1 and 160),
  primary key (case_study_id, device_id)
);
