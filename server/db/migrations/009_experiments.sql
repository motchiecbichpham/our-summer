create table if not exists experiment (
  id integer generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 80),
  short_description text not null check (char_length(short_description) between 1 and 240),
  phenomenon text not null check (char_length(phenomenon) between 1 and 500),
  cover_image_url text not null,
  cover_image_alt text not null,
  topic text not null check (topic in ('acid_base', 'gases', 'colour_change', 'mixtures', 'crystals')),
  age_group text not null check (age_group in ('primary', 'secondary', 'high_school')),
  difficulty smallint not null check (difficulty between 1 and 3),
  estimated_minutes smallint not null check (estimated_minutes > 0),
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists experiment_listing_idx on experiment (status, sort_order, id);

create table if not exists material (
  id integer generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 60),
  kind text not null check (kind in ('ingredient', 'equipment')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['experiment', 'material'] loop
    execute format('drop trigger if exists %I on %I', t || '_set_updated_at', t);
    execute format(
      'create trigger %I before update on %I for each row execute function set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end $$;
