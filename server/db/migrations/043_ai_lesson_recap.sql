-- Pin's recap (docs/specs/ai-lesson-recap.md): one narrated recap per AI lesson and language, made in the authoring
-- step (docs/ai-recaps/README.md) and seeded only once reviewed. Safe to run twice.

create table if not exists ai_lesson_recap (
  lesson_id integer not null references ai_lesson (id) on delete cascade,
  lang text not null check (lang in ('en', 'fr', 'vi')),
  -- The full narration; captions and the transcript come from it (FR-7).
  transcript text not null check (char_length(transcript) between 1 and 4000),
  duration_seconds real not null check (duration_seconds between 45 and 90),
  -- [{ start, end, text }] in seconds, in order. Checked with the rest by server/src/content/validateRecap.ts.
  captions jsonb not null check (jsonb_typeof(captions) = 'array'),
  -- The 2 stop times in seconds: stop N asks recall question N (FR-3).
  stops jsonb not null check (jsonb_typeof(stops) = 'array' and jsonb_array_length(stops) = 2),
  -- [{ at, pose }] Pin's pose cues.
  cues jsonb not null check (jsonb_typeof(cues) = 'array'),
  audio bytea not null check (octet_length(audio) between 1 and 1572864),
  audio_type text not null check (audio_type in ('audio/mpeg')),
  audio_sha256 text generated always as (encode(sha256(audio), 'hex')) stored,
  -- Who reviewed the script (a native speaker for FR and VI) and the voice (BR-2).
  reviewed_by jsonb not null check (
    jsonb_typeof(reviewed_by) = 'object'
    and coalesce(reviewed_by->>'script', '') <> ''
    and coalesce(reviewed_by->>'voice', '') <> ''
  ),
  primary key (lesson_id, lang)
);
