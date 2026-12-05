-- The lab learning loop: predict, what if, remember (docs/specs/lab-learning-loop.md). Safe to run twice.

-- An experiment's questions (null: none). The shape is checked by server/src/content/validate.ts.
alter table experiment add column if not exists learning jsonb;
alter table experiment drop constraint if exists experiment_learning_check;
alter table experiment add constraint experiment_learning_check check (
  learning is null or (
    jsonb_typeof(learning) = 'object'
    and jsonb_typeof(learning->'prediction') = 'object'
    and jsonb_typeof(learning->'what_ifs') = 'array'
    and jsonb_typeof(learning->'recall') = 'array'
  )
);

-- One row per student and experiment: the guess, the recall rounds and the What ifs done.
create table if not exists experiment_learning (
  user_id integer not null references app_user (id) on delete cascade,
  experiment_id integer not null references experiment (id) on delete cascade,
  guess_option text check (guess_option is null or guess_option ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  guess_correct boolean,
  guess_attempt smallint check (guess_attempt is null or guess_attempt >= 1),
  guessed_at timestamptz,
  -- Rounds checked so far (0-3), and when the next one is due (null: none to come).
  recall_round smallint not null default 0 check (recall_round between 0 and 3),
  recall_due_at timestamptz,
  what_ifs jsonb not null default '{}' check (jsonb_typeof(what_ifs) = 'object'),
  primary key (user_id, experiment_id),
  constraint experiment_learning_guess_check check ((guess_option is null) = (guess_correct is null))
);
create index if not exists experiment_learning_experiment_idx on experiment_learning (experiment_id);

-- A recall round with both answers right earns stars (recall-1..3).
alter table star_award drop constraint if exists star_award_award_check;
alter table star_award add constraint star_award_award_check check (
  award in ('first', 'clean', 'faster-1', 'faster-2', 'faster-3', 'recall-1', 'recall-2', 'recall-3')
);

-- Students who finished before this shipped (2026-11-30): round 1 is due on 2026-12-01, not at once. A finish without
-- a row is read as due a day after it (server/src/db/learning.ts), so running this again changes nothing.
insert into experiment_learning (user_id, experiment_id, recall_due_at)
select p.user_id, p.experiment_id, greatest(p.finished_at + interval '1 day', timestamptz '2026-12-01 00:00:00+00')
  from experiment_progress p
 where p.finished_at is not null
on conflict do nothing;
