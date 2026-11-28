-- When the student first finished or skipped the Home product tour (docs/specs/product-tour.md). Null: not yet.
alter table app_user add column if not exists tour_done_at timestamptz;
