-- A device kind for passive parts a circuit needs (resistors), first used by the Huế case.
-- Safe to run twice: the check is dropped and added again with the same definition.
alter table device drop constraint if exists device_kind_check;
alter table device add constraint device_kind_check
  check (kind in ('sensor', 'actuator', 'controller', 'connectivity', 'component'));
