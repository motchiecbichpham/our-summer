-- Case 2: A light for Grandma's stairs (docs/cases/002-hue-night-stairs.md).
-- Draft content in English; FR and VI fall back to English until the translations are approved.
-- No simulation facts yet, so its practice page shows "Coming soon".

insert into kit (slug, name, maker, url) values
  ('arduino-starter-kit', 'Starter Kit', 'Arduino', 'https://store.arduino.cc/products/arduino-starter-kit')
on conflict (slug) do update set name = excluded.name, maker = excluded.maker, url = excluded.url;

insert into device (slug, name, kind, short_description, icon) values
  ('light-sensor', 'Light sensor', 'sensor', 'Senses how much light falls on it, so a board can tell day from night.', 'light'),
  ('potentiometer', 'Knob', 'sensor', 'A knob that turns: the board reads how far it is turned.', 'knob'),
  ('push-button', 'Push button', 'sensor', 'A small button that closes a circuit while it is pressed.', 'button'),
  ('arduino-uno', 'Microcontroller', 'controller', 'A small computer board that reads sensors and controls lights and motors.', 'chip'),
  ('led-white', 'White LED', 'actuator', 'A small, bright light that uses very little power.', 'light'),
  ('resistor-220', 'Resistor 220 Ω', 'component', 'Holds back the current, so a part like an LED gets only what it can take.', 'resistor'),
  ('resistor-10k', 'Resistor 10 kΩ', 'component', 'Holds back the current; with a sensor or a button, it gives the board a clear reading.', 'resistor')
on conflict (slug) do update set name = excluded.name, kind = excluded.kind, short_description = excluded.short_description;

insert into case_study (
  slug, name, short_description, story_setting, story_problem, story_stakes, real_world_note, mission,
  cover_image_alt, location_name, country_code, domain, age_group, difficulty,
  estimated_minutes, status, sort_order, kit_id, translations, characters, devices
)
select
  'hue-night-stairs',
  'A light for Grandma''s stairs',
  'Grandma Hoa lives in a narrow tube house in Huế. At night she climbs steep stairs in the dark to reach the toilet downstairs. Build a light that helps her find each step.',
  E'Huế is a quiet city on the Perfume River. Many families there live in tube houses: narrow and deep, a few metres wide, with rooms stacked on top of each other and steep stairs in between.\n\nGrandma Hoa is 78. She lives with her son''s family in one of these houses. Her bedroom is on the first floor, and the only toilet is on the ground floor, at the back.\n\nAn, her granddaughter, is 13. She sleeps in the room next to Grandma''s, and she has just been given an Arduino starter kit for her birthday.',
  E'Grandma Hoa gets up once or twice every night. The light switch for the stairs is at the bottom, so she walks down in the dark, one hand on the wall, feeling for each step with her foot.\n\nShe won''t leave a light on all night: it shines into An''s room, and she says it wastes electricity. Last week she missed the last step and caught herself on the door frame. She laughed about it at breakfast. Nobody else did.',
  'Falls are dangerous for older people, and a fall at night, when everyone is asleep, can go unnoticed for hours. If nothing changes, Grandma will keep walking down steep stairs in the dark, and one night she may not catch herself.',
  'According to the World Health Organization, falls are the second leading cause of death from unintentional injuries worldwide, and adults over 60 are among those most at risk. Good lighting on stairs, especially at night, is one of the simplest ways to make a home safer.',
  'Make a light that switches on when Grandma presses a button in the dark, stays on long enough for the stairs, then switches off by itself. A knob sets how dark is "dark".',
  'The finished build: an Arduino Uno and a breadboard on a wooden base, with a white LED, a button, a knob and a light sensor wired together',
  'Huế, Vietnam',
  'VN',
  'health',
  'secondary',
  2,
  60,
  'published',
  20,
  kit.id,
  '{}'::jsonb,
  $json$[
    {"name": "Bà Hoa (Grandma Hoa)", "role": "An's grandmother, 78", "description": "Proud and independent. She doesn't want to wake anyone up at night, so she never asks for help.", "avatar_url": null},
    {"name": "An", "role": "Student, 13", "description": "Curious and patient. She has opened the kit's projects book, but hasn't built anything useful yet.", "avatar_url": null},
    {"name": "Mr. Tuấn", "role": "An's father", "description": "Worried about his mother, but he works early and sleeps deeply.", "avatar_url": null}
  ]$json$::jsonb,
  $json$[
    {"device": "light-sensor", "quantity": 1, "purpose": "Tells the board whether the stairs are dark."},
    {"device": "potentiometer", "quantity": 1, "purpose": "Lets An set how dark it must be before the light comes on."},
    {"device": "push-button", "quantity": 1, "purpose": "Grandma presses it beside her bed to ask for the light."},
    {"device": "arduino-uno", "quantity": 1, "purpose": "The brain: reads the button, the knob and the light sensor, and decides."},
    {"device": "led-white", "quantity": 1, "purpose": "Lights the stairs, softly enough not to wake An."},
    {"device": "resistor-220", "quantity": 1, "purpose": "Keeps the LED's current safe, so it doesn't burn out."},
    {"device": "resistor-10k", "quantity": 2, "purpose": "One pairs with the light sensor, one with the button, so the board reads them clearly."}
  ]$json$::jsonb
from kit where kit.slug = 'arduino-starter-kit'
on conflict (slug) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  story_setting = excluded.story_setting,
  story_problem = excluded.story_problem,
  story_stakes = excluded.story_stakes,
  real_world_note = excluded.real_world_note,
  mission = excluded.mission,
  cover_image_alt = excluded.cover_image_alt,
  location_name = excluded.location_name,
  country_code = excluded.country_code,
  domain = excluded.domain,
  age_group = excluded.age_group,
  difficulty = excluded.difficulty,
  estimated_minutes = excluded.estimated_minutes,
  status = excluded.status,
  sort_order = excluded.sort_order,
  kit_id = excluded.kit_id,
  translations = excluded.translations,
  characters = excluded.characters,
  devices = excluded.devices;
