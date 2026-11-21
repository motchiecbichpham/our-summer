-- The simulation of case 1 ("Fresh air for exam summer"): the board out of the box (start)
-- and the finished Butter Bot (goal). See docs/specs/practice-simulation.md and the "Simulation"
-- section of docs/cases/001-hanoi-study-room.md. Anchors live in client/src/three/kits/butterBot.ts.
-- DRAFT: the goal facts are provisional until they are checked against the photo of the finished build.
-- Re-running replaces the facts, so edits here reach existing databases. Safe to run more than once.

-- No photo yet: the page shows the "Photo coming soon" placeholder.
update case_study set output_image_url = null, output_image_alt = null where slug = 'hanoi-study-room';

delete from practice_fact
 where case_study_id = (select id from case_study where slug = 'hanoi-study-room');

insert into practice_fact (
  case_study_id, role, action, subject_device_id, subject_instance, subject_anchor,
  target_device_id, target_scenery, target_instance, target_anchor
)
select cs.id, f.role, f.action, sd.id, 1, f.subject_anchor, td.id, f.target_scenery,
       case when f.target_device is not null or f.target_scenery is not null then 1 end, f.target_anchor
from (values
  -- Out of the box: the five modules are snapped into the module panel.
  ('start', 'attach', 'led-module', null, null, 'module-panel', 'slot-led'),
  ('start', 'attach', 'temp-humidity-sensor', null, null, 'module-panel', 'slot-temp'),
  ('start', 'attach', 'gas-sensor', null, null, 'module-panel', 'slot-gas'),
  ('start', 'attach', 'motion-sensor', null, null, 'module-panel', 'slot-pir'),
  ('start', 'attach', 'ir-module', null, null, 'module-panel', 'slot-ir'),
  -- The finished build (9 facts).
  ('goal', 'insert', 'gas-sensor', null, 'robot-controller', null, 'slot-1'),
  ('goal', 'attach', 'temp-humidity-sensor', null, 'robot-controller', null, 'spot-left'),
  ('goal', 'attach', 'motion-sensor', null, 'robot-controller', null, 'spot-right'),
  ('goal', 'attach', 'led-module', null, 'robot-controller', null, 'spot-top'),
  ('goal', 'connect', 'ir-module', null, 'robot-controller', null, 'connector-front'),
  ('goal', 'mount', 'speaker', null, 'robot-controller', null, 'mount-back'),
  ('goal', 'tighten', 'speaker', 'screw-1', null, null, null),
  ('goal', 'plug_in', 'speaker', 'plug', 'robot-controller', null, 'port-1'),
  ('goal', 'push', 'robot-controller', 'power', null, null, null)
) as f (role, action, subject_device, subject_anchor, target_device, target_scenery, target_anchor)
join case_study cs on cs.slug = 'hanoi-study-room'
join device sd on sd.slug = f.subject_device
left join device td on td.slug = f.target_device;
