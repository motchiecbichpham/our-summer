-- French and Vietnamese content. English stays in the main tables as the source;
-- every text column here is optional and falls back to English field by field.
-- See docs/data-model/translations.md. Safe to run more than once.

create table if not exists case_study_translation (
  case_study_id integer not null references case_study (id) on delete cascade,
  lang text not null check (lang in ('fr', 'vi')),
  name text check (name is null or char_length(name) between 1 and 80),
  short_description text check (short_description is null or char_length(short_description) between 1 and 240),
  story_setting text check (story_setting is null or char_length(story_setting) between 1 and 1000),
  story_problem text check (story_problem is null or char_length(story_problem) between 1 and 1000),
  story_stakes text check (story_stakes is null or char_length(story_stakes) between 1 and 500),
  real_world_note text check (real_world_note is null or char_length(real_world_note) between 1 and 500),
  mission text check (mission is null or char_length(mission) between 1 and 300),
  location_name text check (location_name is null or char_length(location_name) >= 1),
  cover_image_alt text check (cover_image_alt is null or char_length(cover_image_alt) >= 1),
  updated_at timestamptz not null default now(),
  primary key (case_study_id, lang)
);

create table if not exists case_study_character_translation (
  character_id integer not null references case_study_character (id) on delete cascade,
  lang text not null check (lang in ('fr', 'vi')),
  name text check (name is null or char_length(name) between 1 and 60),
  role text check (role is null or char_length(role) between 1 and 80),
  description text check (description is null or char_length(description) between 1 and 300),
  updated_at timestamptz not null default now(),
  primary key (character_id, lang)
);

create table if not exists device_translation (
  device_id integer not null references device (id) on delete cascade,
  lang text not null check (lang in ('fr', 'vi')),
  name text check (name is null or char_length(name) between 1 and 60),
  short_description text check (short_description is null or char_length(short_description) between 1 and 160),
  updated_at timestamptz not null default now(),
  primary key (device_id, lang)
);

create table if not exists case_study_device_translation (
  case_study_id integer not null,
  device_id integer not null,
  lang text not null check (lang in ('fr', 'vi')),
  purpose text check (purpose is null or char_length(purpose) between 1 and 160),
  updated_at timestamptz not null default now(),
  primary key (case_study_id, device_id, lang),
  foreign key (case_study_id, device_id) references case_study_device (case_study_id, device_id) on delete cascade
);

do $$
declare t text;
begin
  foreach t in array array[
    'case_study_translation', 'case_study_character_translation',
    'device_translation', 'case_study_device_translation'
  ] loop
    execute format('drop trigger if exists %I on %I', t || '_set_updated_at', t);
    execute format(
      'create trigger %I before update on %I for each row execute function set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end $$;
