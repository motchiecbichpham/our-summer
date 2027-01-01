-- AI Basics by age (docs/specs/ai-basics.md): 9 lessons for each level in place of the first 9 lessons, with a
-- worked example or a guess first, a real-life mission, practice questions, and Story in place of Pixels.
-- Safe to run twice: the old lessons are deleted by slug, columns use `if not exists`, checks are dropped and added again.

-- The first 9 lessons, with the progress and recall rounds in them (cascade). Stars students earned stay in star_award.
delete from ai_lesson where slug in (
  'is-it-ai', 'exact-instructions', 'learning-from-examples', 'data-is-food', 'when-ai-gets-it-wrong',
  'patterns-everywhere', 'guess-the-next-word', 'is-it-real', 'ai-and-me'
);

alter table ai_lesson
  add column if not exists level text not null check (level in ('primary', 'secondary', 'high_school')),
  -- The curriculum unit: the same 8 units come back at every level.
  add column if not exists unit smallint not null check (unit between 1 and 8),
  -- What the student learns, and what to do in the activity. The default only lets this file run on existing rows:
  -- server/src/content/validateAi.ts requires both.
  add column if not exists goal text not null default '' check (char_length(goal) <= 200),
  add column if not exists task text not null default '' check (char_length(task) <= 300),
  -- Primary only: an example solved step by step, read before the activity.
  add column if not exists worked_example text check (char_length(worked_example) between 1 and 400),
  add column if not exists mission text not null check (char_length(mission) between 1 and 300),
  -- { question, options, items }: shapes and counts are checked by server/src/content/validateAi.ts.
  add column if not exists practice jsonb not null check (
    jsonb_typeof(practice) = 'object'
    and jsonb_typeof(practice->'options') = 'array'
    and jsonb_typeof(practice->'items') = 'array'
  );

-- `number` is now the place in the level (1-9).
alter table ai_lesson drop constraint if exists ai_lesson_number_key;
alter table ai_lesson drop constraint if exists ai_lesson_level_number_key;
alter table ai_lesson add constraint ai_lesson_level_number_key unique (level, number);

alter table ai_lesson drop constraint if exists ai_lesson_mode_check;
alter table ai_lesson add constraint ai_lesson_mode_check check (mode in ('sort', 'train', 'sequence', 'next-word', 'story'));

-- Primary has a worked example in place of the guess.
alter table ai_lesson drop constraint if exists ai_lesson_learning_check;
alter table ai_lesson add constraint ai_lesson_learning_check check (
  jsonb_typeof(learning) = 'object'
  and jsonb_typeof(learning->'prediction') in ('object', 'null')
  and jsonb_typeof(learning->'what_ifs') = 'array'
  and jsonb_typeof(learning->'recall') = 'array'
);

-- A student's answers to the practice questions: the first one (how well the lesson taught it) and the last one
-- (what to ask again).
create table if not exists ai_practice_answer (
  user_id integer not null references app_user (id) on delete cascade,
  lesson_id integer not null references ai_lesson (id) on delete cascade,
  item_id text not null check (item_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  first_correct boolean not null,
  last_correct boolean not null,
  tries integer not null default 1 check (tries >= 1),
  answered_at timestamptz not null,
  primary key (user_id, lesson_id, item_id)
);
create index if not exists ai_practice_answer_lesson_idx on ai_practice_answer (lesson_id);
