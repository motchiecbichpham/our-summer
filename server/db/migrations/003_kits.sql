-- Kits: the real hardware kit a case study is built with (e.g. CircuitMess Butter Bot).
-- See docs/data-model/case-study.md. Safe to run more than once.

create table if not exists kit (
  id integer generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 80),
  maker text not null check (char_length(maker) between 1 and 80),
  url text,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists kit_set_updated_at on kit;
create trigger kit_set_updated_at before update on kit
  for each row execute function set_updated_at();

-- Optional: a case may not use a kit. A kit can't be deleted while a case uses it.
alter table case_study add column if not exists kit_id integer references kit (id) on delete restrict;
create index if not exists case_study_kit_idx on case_study (kit_id);
