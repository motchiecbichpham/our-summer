-- Student accounts and sign-in sessions. See docs/specs/accounts-sign-in.md.
-- Safe to run more than once. Uses set_updated_at() from 001_case_studies.sql.

-- "user" is reserved in Postgres.
create table if not exists app_user (
  id integer generated always as identity primary key,
  -- Stored trimmed and lower-cased, so lookups are case-insensitive.
  email text not null check (email = lower(email) and char_length(email) between 3 and 254),
  nickname text not null check (char_length(nickname) between 1 and 40),
  -- scrypt$<log2 N>$<r>$<p>$<salt>$<hash>, see server/src/auth/passwords.ts
  password_hash text not null,
  preferred_lang text not null default 'en' check (preferred_lang in ('en', 'fr', 'vi')),
  last_sign_in_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists app_user_email_key on app_user (email);

drop trigger if exists app_user_set_updated_at on app_user;
create trigger app_user_set_updated_at before update on app_user
  for each row execute function set_updated_at();

-- One row per signed-in device. Only the SHA-256 of the token is stored; the token itself is in the cookie.
create table if not exists user_session (
  token_hash bytea primary key,
  user_id integer not null references app_user (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists user_session_user_idx on user_session (user_id);
create index if not exists user_session_expires_idx on user_session (expires_at);
