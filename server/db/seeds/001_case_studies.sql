-- Devices and the first two real case studies. Safe to run more than once.

insert into device (slug, name, kind, short_description, icon) values
  ('temperature-sensor', 'Temperature sensor', 'sensor', 'Measures how hot or cold the air is.', 'thermometer'),
  ('soil-moisture-sensor', 'Soil moisture sensor', 'sensor', 'Measures how wet the soil is.', 'droplet'),
  ('microcontroller', 'Microcontroller', 'controller', 'A tiny computer that reads sensors and decides what to do.', 'chip'),
  ('relay', 'Relay', 'actuator', 'An electric switch the microcontroller can turn on and off.', 'switch'),
  ('electric-heater', 'Electric heater', 'actuator', 'Warms the room when it is switched on.', 'flame'),
  ('water-pump', 'Water pump', 'actuator', 'Pushes water through pipes to the plants.', 'pump'),
  ('nutrient-doser', 'Nutrient doser', 'actuator', 'Adds a measured amount of plant food to the water.', 'flask'),
  ('wifi-gateway', 'Wi-Fi gateway', 'connectivity', 'Connects the devices to the internet so you can check them from far away.', 'wifi')
on conflict (slug) do nothing;

insert into case_study (
  slug, name, short_description, story_setting, story_problem, story_stakes, real_world_note, mission,
  cover_image_url, cover_image_alt, location_name, country_code, domain, age_group, difficulty,
  estimated_minutes, status, sort_order
) values
(
  'siberia-heating',
  'Keep warm in Oymyakon',
  'Winter drops below −50°C. Help Grandma Anya''s house heat itself before the pipes freeze.',
  'Oymyakon is a small village in Siberia, Russia, and one of the coldest places where people live. Winter lasts most of the year, and on many days the air outside is colder than the inside of a freezer.

People here keep their homes warm day and night. A cold house is not just uncomfortable: it can be dangerous.',
  'Grandma Anya lives alone in a wooden house at the edge of the village. Her old heater has only an on/off switch. At night she falls asleep, the house slowly cools down, and by morning the kitchen is freezing.',
  'If the house gets too cold, the water pipes can freeze and burst. Then Grandma Anya has no running water until spring.',
  'In February 1933, Oymyakon recorded about −67.7°C, one of the lowest temperatures ever measured in a place where people live all year.',
  'Turn the heater on when the house drops below 18°C, and off again above 21°C.',
  '/images/cases/siberia-heating.jpg',
  'A small wooden house under deep snow at dusk, with warm light in the window',
  'Oymyakon, Siberia', 'RU', 'smart_home', 'secondary', 1, 30, 'published', 1
),
(
  'tet-cabbage',
  'Water the Tet cabbage',
  'The family is busy for Tet. Keep the cabbage field watered and fed while they celebrate.',
  'In a village in the Red River Delta in northern Vietnam, families grow winter vegetables on small fields. Cabbage planted in autumn is ready to sell just before Tet, the Lunar New Year.

Tet is the biggest holiday of the year. Everyone visits relatives, cooks and celebrates for many days.',
  'Minh''s family grows cabbage behind their house. During Tet nobody has time to water the field every morning, and the dry winter wind makes the soil dry out fast.',
  'Without water and nutrients for a week, the cabbage wilts and the family loses the harvest they planned to sell after the holiday.',
  'Tet holidays often last a week or more, and many farming families plan their planting so crops are ready for the busy holiday market.',
  'Water the cabbage when the soil gets dry, and add nutrients once a day.',
  '/images/cases/tet-cabbage.jpg',
  'Rows of green cabbage in a small field with a village house behind',
  'Red River Delta, Vietnam', 'VN', 'smart_farm', 'secondary', 2, 40, 'published', 2
)
on conflict (slug) do nothing;

-- Characters: only added if the case doesn't have a character with that name yet.
insert into case_study_character (case_study_id, name, role, description, position)
select cs.id, c.name, c.role, c.description, c.position
from (values
  ('siberia-heating', 'Grandma Anya', 'Lives alone in the house', 'She has lived in Oymyakon all her life and knows every winter trick, but she can''t stay awake all night to watch the heater.', 1),
  ('siberia-heating', 'Ivan', 'Her grandson in the city', 'He worries about her and wants to check the house temperature from his phone.', 2),
  ('tet-cabbage', 'Minh', 'A secondary school student', 'Minh helps on the field after school and wants the cabbage to survive the holiday.', 1),
  ('tet-cabbage', 'Mother', 'Runs the family farm', 'She will be cooking and visiting relatives for the whole of Tet.', 2)
) as c (case_slug, name, role, description, position)
join case_study cs on cs.slug = c.case_slug
where not exists (
  select 1 from case_study_character x where x.case_study_id = cs.id and x.name = c.name
);

-- Devices used by each case, in order.
insert into case_study_device (case_study_id, device_id, position, quantity, purpose)
select cs.id, d.id, l.position, l.quantity, l.purpose
from (values
  ('siberia-heating', 'temperature-sensor', 1, 1, 'Measures the living room so the heater knows when to start.'),
  ('siberia-heating', 'microcontroller', 2, 1, 'Compares the temperature with 18°C and 21°C and decides.'),
  ('siberia-heating', 'relay', 3, 1, 'Switches the heater on and off for the microcontroller.'),
  ('siberia-heating', 'electric-heater', 4, 1, 'Warms the house.'),
  ('tet-cabbage', 'soil-moisture-sensor', 1, 2, 'One at each end of the field, to know when the soil is dry.'),
  ('tet-cabbage', 'microcontroller', 2, 1, 'Decides when to water and when to add nutrients.'),
  ('tet-cabbage', 'water-pump', 3, 1, 'Waters the field from the family well.'),
  ('tet-cabbage', 'nutrient-doser', 4, 1, 'Adds plant food to the water once a day.'),
  ('tet-cabbage', 'wifi-gateway', 5, 1, 'Lets Minh check the field from a relative''s house.')
) as l (case_slug, device_slug, position, quantity, purpose)
join case_study cs on cs.slug = l.case_slug
join device d on d.slug = l.device_slug
on conflict (case_study_id, device_id) do nothing;
