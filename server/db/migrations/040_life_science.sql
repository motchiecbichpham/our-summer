-- Life Science courses (docs/specs/life-science-list.md, docs/data-model/life-science-course.md). Safe to run twice.
create or replace function set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create table if not exists life_science_course (
  id integer generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 80),
  short_description text not null check (char_length(short_description) between 1 and 240),
  cover_image_alt text not null check (char_length(cover_image_alt) between 1 and 200),
  topic text not null check (topic in ('plants', 'animals', 'human_body', 'ecosystems_life_cycles')),
  age_group text not null check (age_group in ('primary', 'secondary', 'high_school')),
  difficulty smallint not null check (difficulty between 1 and 3),
  estimated_minutes smallint not null check (estimated_minutes > 0),
  lessons jsonb not null check (jsonb_typeof(lessons) = 'array' and jsonb_array_length(lessons) >= 1),
  translations jsonb not null default '{}' check (jsonb_typeof(translations) = 'object'),
  status text not null default 'draft' check (status in ('draft', 'published')),
  cover_image_type text check (cover_image_type in ('image/jpeg', 'image/png', 'image/webp', 'image/svg+xml')),
  cover_image bytea check (octet_length(cover_image) between 1 and 2097152),
  cover_image_sha256 text generated always as (encode(sha256(cover_image), 'hex')) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((cover_image is null) = (cover_image_type is null))
);

create index if not exists life_science_course_list_idx on life_science_course (status, created_at, id);

drop trigger if exists life_science_course_set_updated_at on life_science_course;
create trigger life_science_course_set_updated_at before update on life_science_course
  for each row execute function set_updated_at();
