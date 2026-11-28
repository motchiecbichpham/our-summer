-- Each hub category sits on one shelf: IoT components, chemistry lab materials, or the toy box (023: achievement badges).
-- The check lists every shelf, because this file runs again on every migrate, after toys exist.
alter table hub_category add column if not exists shelf text not null default 'iot';

alter table hub_category drop constraint if exists hub_category_shelf_check;
alter table hub_category add constraint hub_category_shelf_check check (shelf in ('iot', 'lab', 'toy'));

create index if not exists hub_category_shelf_idx on hub_category (shelf, sort_order);
