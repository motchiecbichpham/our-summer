-- Each hub category sits on one shelf: IoT components or chemistry lab materials.
alter table hub_category add column if not exists shelf text not null default 'iot';

alter table hub_category drop constraint if exists hub_category_shelf_check;
alter table hub_category add constraint hub_category_shelf_check check (shelf in ('iot', 'lab'));

create index if not exists hub_category_shelf_idx on hub_category (shelf, sort_order);
