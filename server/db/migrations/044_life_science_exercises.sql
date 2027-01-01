-- Life Science exercises (docs/specs/life-science-exercises.md). Safe to run twice.
create table if not exists life_science_exercise (
  id integer generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  position smallint not null check (position > 0),
  name text not null check (char_length(name) between 1 and 80),
  task text not null check (char_length(task) between 1 and 600),
  answer text not null check (char_length(answer) between 1 and 400),
  cover_image_alt text not null check (char_length(cover_image_alt) between 1 and 200),
  topic text not null check (topic in ('plants', 'animals', 'human_body', 'ecosystems_life_cycles', 'living_things')),
  age_range text not null check (age_range in ('3-5', '6-8', '9-10', '11-12')),
  difficulty smallint not null check (difficulty between 1 and 3),
  kind text not null check (kind in ('match', 'choose', 'move', 'order', 'outdoor', 'count', 'riddle', 'draw', 'quiz',
    'sort', 'hands_on', 'investigate', 'think', 'compare', 'fill_gaps', 'calculate')),
  duration_minutes integer check (duration_minutes > 0),
  credit jsonb not null check (jsonb_typeof(credit) = 'object'),
  translations jsonb not null default '{}' check (jsonb_typeof(translations) = 'object'),
  status text not null default 'draft' check (status in ('draft', 'published')),
  cover_image_type text check (cover_image_type in ('image/jpeg', 'image/png', 'image/webp', 'image/svg+xml')),
  cover_image bytea check (octet_length(cover_image) between 1 and 2097152),
  cover_image_sha256 text generated always as (encode(sha256(cover_image), 'hex')) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((cover_image is null) = (cover_image_type is null))
);

create index if not exists life_science_exercise_list_idx on life_science_exercise (status, position, id);

drop trigger if exists life_science_exercise_set_updated_at on life_science_exercise;
create trigger life_science_exercise_set_updated_at before update on life_science_exercise
  for each row execute function set_updated_at();

-- The questions the child answers on the page: a list of `choice` and `text` questions (docs/specs/life-science-exercises.md).
alter table life_science_exercise
  add column if not exists questions jsonb not null default '[]' check (jsonb_typeof(questions) = 'array');
