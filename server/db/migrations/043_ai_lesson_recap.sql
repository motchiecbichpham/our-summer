-- Pin's recap (docs/specs/ai-lesson-recap.md): one narrated recap per AI lesson and language. A row exists only
-- for a language whose reviewed narration audio exists (FR-2); the captions are the narration text (FR-7).
-- Shapes the database can't check (increasing stops, ordered captions, cue poses) are in
-- server/src/content/validateRecap.ts. Safe to run twice: the table uses `if not exists`.

create table if not exists ai_lesson_recap (
  lesson_id integer not null references ai_lesson (id) on delete cascade,
  lang text not null check (lang in ('en', 'fr', 'vi')),
  -- About 60 seconds of narration (BR-4).
  duration_seconds numeric(5, 2) not null check (duration_seconds between 45 and 90),
  -- The 2 stop times in seconds: stop N asks recall question N (FR-3).
  stops jsonb not null check (jsonb_typeof(stops) = 'array' and jsonb_array_length(stops) = 2),
  -- Pin's poses: [{ "at": seconds, "pose": "talk" | "nod" | "point" | "think" }].
  cues jsonb not null check (jsonb_typeof(cues) = 'array'),
  -- The narration, timed: [{ "start": seconds, "end": seconds, "text": "..." }].
  captions jsonb not null check (jsonb_typeof(captions) = 'array' and jsonb_array_length(captions) > 0),
  -- The reviewed AI-voice narration (BR-3), at most 1.5 MB (NFR-1).
  audio bytea not null check (octet_length(audio) between 1 and 1572864),
  audio_type text not null check (audio_type in ('audio/mpeg', 'audio/ogg', 'audio/mp4', 'audio/webm')),
  audio_sha256 text generated always as (encode(sha256(audio), 'hex')) stored,
  primary key (lesson_id, lang)
);
