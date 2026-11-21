-- DEVELOPMENT ONLY: a small simulation on filler-case-14, built with the Butter Bot kit, that uses
-- all 15 actions (the 10 fact actions in the goal, their 5 opposites to fix mistakes).
-- Two gas sensors test quantity above 1. Runs after dev_002. Safe to run more than once.

update case_study set kit_id = (select id from kit where slug = 'butter-bot') where slug = 'filler-case-14';

-- Exactly the Butter Bot devices below: drop the generic device dev_002 gave this case.
delete from case_study_device
 where case_study_id = (select id from case_study where slug = 'filler-case-14')
   and device_id not in (
     select id from device
      where slug in ('gas-sensor', 'robot-controller', 'led-module', 'ir-module', 'speaker')
   );

insert into case_study_device (case_study_id, device_id, position, quantity)
select cs.id, d.id, l.position, l.quantity
from (values
  ('gas-sensor', 1, 2),
  ('robot-controller', 2, 1),
  ('led-module', 3, 1),
  ('ir-module', 4, 1),
  ('speaker', 5, 1)
) as l (device_slug, position, quantity)
join case_study cs on cs.slug = 'filler-case-14'
join device d on d.slug = l.device_slug
on conflict (case_study_id, device_id) do update set position = excluded.position, quantity = excluded.quantity;

delete from practice_fact where case_study_id = (select id from case_study where slug = 'filler-case-14');

insert into practice_fact (
  case_study_id, role, action, subject_device_id, subject_instance, subject_anchor,
  target_device_id, target_scenery, target_instance, target_anchor
)
select cs.id, f.role, f.action, sd.id, f.subject_instance, f.subject_anchor, td.id, f.target_scenery,
       case when f.target_device is not null or f.target_scenery is not null then 1 end, f.target_anchor
from (values
  ('start', 'attach', 'led-module', 1, null, null, 'module-panel', 'slot-led'),
  ('goal', 'insert', 'gas-sensor', 1, null, 'robot-controller', null, 'slot-1'),
  ('goal', 'attach', 'gas-sensor', 2, null, 'robot-controller', null, 'spot-left'),
  ('goal', 'attach', 'led-module', 1, null, 'robot-controller', null, 'spot-top'),
  ('goal', 'connect', 'ir-module', 1, null, 'robot-controller', null, 'connector-front'),
  ('goal', 'mount', 'speaker', 1, null, 'robot-controller', null, 'mount-back'),
  ('goal', 'tighten', 'speaker', 1, 'screw-1', null, null, null),
  ('goal', 'secure', 'speaker', 1, 'latch', null, null, null),
  ('goal', 'plug_in', 'speaker', 1, 'plug', 'robot-controller', null, 'port-1'),
  ('goal', 'connect_cable', 'gas-sensor', 1, 'port', 'robot-controller', null, 'port-2'),
  ('goal', 'connect_wire', 'gas-sensor', 2, 'pin-a', 'robot-controller', null, 'pin-1'),
  ('goal', 'push', 'robot-controller', 1, 'power', null, null, null)
) as f (role, action, subject_device, subject_instance, subject_anchor, target_device, target_scenery, target_anchor)
join case_study cs on cs.slug = 'filler-case-14'
join device sd on sd.slug = f.subject_device
left join device td on td.slug = f.target_device;
