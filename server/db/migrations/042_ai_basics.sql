-- AI Basics (docs/specs/ai-basics.md): the lessons, each student's progress and learning loop, and star awards for
-- AI lessons. Safe to run twice: tables use `if not exists`, checks are dropped and added again.

create table if not exists ai_lesson (
  id integer generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- The suggested order (1-9); every lesson is open.
  number smallint not null unique check (number between 1 and 99),
  title text not null check (char_length(title) between 1 and 80),
  summary text not null check (char_length(summary) between 1 and 200),
  hook text not null check (char_length(hook) between 1 and 300),
  big_idea text not null check (char_length(big_idea) between 1 and 600),
  mode text not null check (mode in ('sort', 'train', 'sequence', 'pixels', 'next-word')),
  minutes smallint not null check (minutes between 1 and 60),
  -- The activity's rules (null: "Coming soon"). Shapes per mode are checked by server/src/content/validateAi.ts.
  activity jsonb check (activity is null or (jsonb_typeof(activity) = 'object' and activity->>'mode' = mode)),
  -- The prediction, the What ifs and the recall questions (docs/specs/lab-learning-loop.md shapes).
  learning jsonb not null check (
    jsonb_typeof(learning) = 'object'
    and jsonb_typeof(learning->'prediction') = 'object'
    and jsonb_typeof(learning->'what_ifs') = 'array'
    and jsonb_typeof(learning->'recall') = 'array'
  ),
  translations jsonb not null default '{}' check (
    jsonb_typeof(translations) = 'object' and translations - array['fr','vi'] = '{}'::jsonb
  ),
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now()
);

-- One attempt at a time per student and lesson, as experiment_progress.
create table if not exists ai_lesson_progress (
  user_id integer not null references app_user (id) on delete cascade,
  lesson_id integer not null references ai_lesson (id) on delete cascade,
  status text not null check (status in ('in_progress', 'finished')),
  started_at timestamptz not null default now(),
  last_opened_at timestamptz not null default now(),
  finished_at timestamptz,
  state jsonb check (state is null or jsonb_typeof(state) = 'object'),
  state_version integer not null default 0 check (state_version >= 0),
  active_seconds integer not null default 0 check (active_seconds >= 0),
  last_tick_at timestamptz,
  mistakes integer not null default 0 check (mistakes >= 0),
  attempt smallint not null default 1 check (attempt >= 1),
  attempt_finished_at timestamptz,
  best_seconds integer check (best_seconds is null or best_seconds >= 0),
  primary key (user_id, lesson_id),
  constraint ai_lesson_progress_finished_at_check check ((status = 'finished') = (finished_at is not null))
);
create index if not exists ai_lesson_progress_user_opened_idx on ai_lesson_progress (user_id, last_opened_at desc);
create index if not exists ai_lesson_progress_lesson_idx on ai_lesson_progress (lesson_id);

-- The guess, the recall rounds and the What ifs done, as experiment_learning.
create table if not exists ai_lesson_learning (
  user_id integer not null references app_user (id) on delete cascade,
  lesson_id integer not null references ai_lesson (id) on delete cascade,
  guess_option text check (guess_option is null or guess_option ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  guess_correct boolean,
  guessed_at timestamptz,
  recall_round smallint not null default 0 check (recall_round between 0 and 3),
  recall_due_at timestamptz,
  what_ifs jsonb not null default '{}' check (jsonb_typeof(what_ifs) = 'object'),
  primary key (user_id, lesson_id),
  constraint ai_lesson_learning_guess_check check ((guess_option is null) = (guess_correct is null))
);
create index if not exists ai_lesson_learning_lesson_idx on ai_lesson_learning (lesson_id);

-- Stars for AI lessons: the same awards as a lab, under their own content kind.
alter table star_award drop constraint if exists star_award_content_kind_check;
alter table star_award add constraint star_award_content_kind_check check (content_kind in ('case', 'experiment', 'ai_lesson'));
