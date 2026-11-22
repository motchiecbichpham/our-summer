create table if not exists case_study_image (
  case_study_id integer not null references case_study (id) on delete cascade,
  key text not null check (
    key ~ '^(cover|material/[a-z0-9]+(-[a-z0-9]+)*/(front-right|back-right|back-left|front-left|top|bottom))$'
  ),
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp', 'image/svg+xml')),
  data bytea not null check (octet_length(data) between 1 and 2097152),
  sha256 text generated always as (encode(sha256(data), 'hex')) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (case_study_id, key)
);

create table if not exists experiment_image (
  experiment_id integer not null references experiment (id) on delete cascade,
  key text not null check (
    key ~ '^(cover|material/[a-z0-9]+(-[a-z0-9]+)*/(front-right|back-right|back-left|front-left|top|bottom))$'
  ),
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp', 'image/svg+xml')),
  data bytea not null check (octet_length(data) between 1 and 2097152),
  sha256 text generated always as (encode(sha256(data), 'hex')) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (experiment_id, key)
);

alter table case_study drop column if exists cover_image_url;
alter table experiment drop column if exists cover_image_url;

do $$
declare t text;
begin
  foreach t in array array['case_study_image', 'experiment_image'] loop
    execute format('drop trigger if exists %I on %I', t || '_set_updated_at', t);
    execute format(
      'create trigger %I before update on %I for each row execute function set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end $$;
