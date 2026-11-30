create table if not exists hub_category (
  id integer generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 60),
  sort_order integer not null,
  translations jsonb not null default '{}' check (
    jsonb_typeof(translations) = 'object' and translations - array['fr','vi'] = '{}'::jsonb
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists hub_category_set_updated_at on hub_category;
create trigger hub_category_set_updated_at before update on hub_category
  for each row execute function set_updated_at();

create table if not exists hub_device (
  id integer generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id integer not null references hub_category (id) on delete restrict,
  sort_order integer not null,
  name text not null check (char_length(name) between 1 and 60),
  role text not null check (char_length(role) between 1 and 120),
  modelled_on text not null check (char_length(modelled_on) between 1 and 120),
  model jsonb not null check (jsonb_typeof(model) = 'object' and jsonb_typeof(model->'parts') = 'array'),
  translations jsonb not null default '{}' check (
    jsonb_typeof(translations) = 'object' and translations - array['fr','vi'] = '{}'::jsonb
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists hub_device_category_idx on hub_device (category_id, sort_order);

drop trigger if exists hub_device_set_updated_at on hub_device;
create trigger hub_device_set_updated_at before update on hub_device
  for each row execute function set_updated_at();
