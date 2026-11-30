-- A Device Hub object an admin is designing with the 3d-object agent (docs/superpowers/specs/2026-11-27-hub-agent-design-design.md).
-- Nothing here reaches hub_device until the admin confirms. Safe to run twice.
create table if not exists hub_device_draft (
  id uuid primary key default gen_random_uuid(),
  shelf text not null check (shelf in ('iot', 'lab')),
  request_name text not null check (char_length(request_name) between 1 and 60),
  request_description text not null check (char_length(request_description) between 1 and 500),
  status text not null default 'designing' check (status in ('designing', 'ready', 'failed', 'confirmed', 'discarded')),
  -- Who failed a 'failed' draft: the agent declined the request ('agent', the admin can answer), or the run broke ('run').
  failure text check (failure in ('agent', 'run')),
  session_id text,
  slug text check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  result jsonb check (result is null or jsonb_typeof(result) = 'object'),
  error text,
  rounds jsonb not null default '[]' check (jsonb_typeof(rounds) = 'array'),
  created_by integer not null references app_user (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists hub_device_draft_slug_key on hub_device_draft (slug)
  where status <> 'discarded' and slug is not null;

-- One design run at a time.
create unique index if not exists hub_device_draft_one_running on hub_device_draft ((true))
  where status = 'designing';

create index if not exists hub_device_draft_open_idx on hub_device_draft (created_by, created_at desc)
  where status in ('designing', 'ready', 'failed');

drop trigger if exists hub_device_draft_set_updated_at on hub_device_draft;
create trigger hub_device_draft_set_updated_at before update on hub_device_draft
  for each row execute function set_updated_at();
