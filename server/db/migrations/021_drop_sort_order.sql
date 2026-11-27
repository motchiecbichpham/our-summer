-- Case studies and experiments are listed in the order they were created (created_at, then id), so the hand-set
-- sort_order goes. Safe to run twice.
drop index if exists case_study_listing_idx;
drop index if exists experiment_listing_idx;
alter table case_study drop column if exists sort_order;
alter table experiment drop column if exists sort_order;
create index if not exists case_study_listing_idx on case_study (status, created_at, id);
create index if not exists experiment_listing_idx on experiment (status, created_at, id);
