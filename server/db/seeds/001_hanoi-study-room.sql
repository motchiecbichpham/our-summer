-- Case 1: "Fresh air for exam summer" (Hanoi), built with the CircuitMess Butter Bot kit.
-- Content approved 2026-11-21: docs/cases/001-hanoi-study-room.md. Safe to run more than once.

insert into kit (slug, name, maker, url) values
  ('butter-bot', 'Butter Bot', 'CircuitMess', 'https://circuitmess.com/fr-en/bundles/butter-bot')
on conflict (slug) do nothing;

insert into device (slug, name, kind, short_description, icon) values
  ('gas-sensor', 'Gas sensor', 'sensor', 'Measures gases in the air to tell how fresh or stale it is.', 'wind'),
  ('temp-humidity-sensor', 'Temperature & humidity sensor', 'sensor', 'Measures how hot the air is and how much water it holds.', 'thermometer'),
  ('motion-sensor', 'Motion sensor', 'sensor', 'Notices when something warm, like a person, moves nearby.', 'motion'),
  ('robot-controller', 'Robot controller', 'controller', 'The robot''s small computer: it reads the sensors and decides what to do.', 'chip'),
  ('led-module', 'LED module', 'actuator', 'Small lights that can glow in different colours.', 'light'),
  ('speaker', 'Speaker', 'actuator', 'Plays sounds and lets the robot talk.', 'speaker'),
  ('ir-module', 'Infrared transmitter', 'actuator', 'Sends invisible light signals, like a TV remote.', 'remote')
on conflict (slug) do nothing;

insert into case_study (
  slug, name, short_description, story_setting, story_problem, story_stakes, real_world_note, mission,
  cover_image_url, cover_image_alt, location_name, country_code, domain, age_group, difficulty,
  estimated_minutes, status, sort_order, kit_id
)
select
  'hanoi-study-room',
  'Fresh air for exam summer',
  'Minh studies for the grade 10 exam in a small, closed bedroom in Hanoi. By evening he is sleepy and has a headache. Build a desk robot that keeps an eye on the air for him.',
  E'It is June in Hanoi. Outside, the air is hot and wet, often above 35°C, and the streets are loud with motorbikes until late at night.\n\nMinh is 14. In a few weeks he takes the grade 10 entrance exam, and every place at the good public high schools is fought for. So every evening after dinner he shuts himself in his small bedroom, closes the window against the heat and the noise, turns on the air conditioner, and studies until eleven.\n\nOn his desk sits Bơ, the little robot he built from a kit last month. So far Bơ only tells jokes.',
  E'Every evening goes the same way. At seven Minh feels sharp. By nine he is yawning, his head aches, and the same exercise takes three tries.\n\nHis mother thinks he is just tired. But the room is small, the window and door are shut for hours, and every breath Minh lets out adds carbon dioxide to the air. Nobody notices, because stale air has no colour and almost no smell.\n\nAnd when Minh finally goes to bed, or leaves for a snack and forgets, the air conditioner keeps running in an empty room all night.',
  'If nothing changes, Minh spends his most important study weeks half asleep, and his mother pays for cooling an empty room every night. Hanoi summers are also when the city''s power grid is under the most strain, so wasted electricity matters for everyone.',
  'Outdoor air has about 420 parts per million (ppm) of carbon dioxide. In a closed bedroom with one person, it can climb past 1,000 ppm within a few hours. Many building guidelines aim to stay below about 1,000 ppm, and studies have linked higher levels with sleepiness and weaker concentration.',
  'Make the robot glow and speak when the air gets stale, and turn the air conditioner off by infrared when nobody has been at the desk for 10 minutes.',
  '/images/cases/hanoi-study-room.jpg',
  'Front view of Bơ, Minh''s desk robot, built from the Butter Bot kit',
  'Hanoi, Vietnam',
  'VN',
  'smart_home',
  'secondary',
  1,
  45,
  'published',
  10,
  kit.id
from kit where kit.slug = 'butter-bot'
-- Re-running the seed updates the content, so edits here reach existing databases.
on conflict (slug) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  story_setting = excluded.story_setting,
  story_problem = excluded.story_problem,
  story_stakes = excluded.story_stakes,
  real_world_note = excluded.real_world_note,
  mission = excluded.mission,
  cover_image_url = excluded.cover_image_url,
  cover_image_alt = excluded.cover_image_alt,
  location_name = excluded.location_name,
  country_code = excluded.country_code,
  domain = excluded.domain,
  age_group = excluded.age_group,
  difficulty = excluded.difficulty,
  estimated_minutes = excluded.estimated_minutes,
  status = excluded.status,
  sort_order = excluded.sort_order,
  kit_id = excluded.kit_id;

-- Characters: only added if the case doesn't have a character with that name yet.
insert into case_study_character (case_study_id, name, role, description, position)
select cs.id, c.name, c.role, c.description, c.position
from (values
  ('Minh', 'Student, 14, preparing for the grade 10 exam', 'Hard-working, but by nine o''clock his eyes close over his maths book.', 1),
  ('Mrs. Lan', 'Minh''s mother', 'Works long days. She worries about Minh''s health and about the electricity bill.', 2),
  ('Bơ', 'Minh''s desk robot', 'Built from a kit. It can talk, glow and send remote-control signals, but nobody has taught it anything useful yet.', 3)
) as c (name, role, description, position)
join case_study cs on cs.slug = 'hanoi-study-room'
where not exists (
  select 1 from case_study_character x where x.case_study_id = cs.id and x.name = c.name
);

-- Devices used by the case, in order.
insert into case_study_device (case_study_id, device_id, position, quantity, purpose)
select cs.id, d.id, l.position, l.quantity, l.purpose
from (values
  ('gas-sensor', 1, 1, 'Tells Bơ how stale the air in the room is getting.'),
  ('temp-humidity-sensor', 2, 1, 'Shows whether the room is too hot or too damp to study well.'),
  ('motion-sensor', 3, 1, 'Notices when Minh is at his desk and when he has left.'),
  ('robot-controller', 4, 1, 'Bơ''s brain: reads the sensors and decides what to do.'),
  ('led-module', 5, 1, 'Glows green, orange or red so Minh can see the air quality at a glance.'),
  ('speaker', 6, 1, 'Bơ says out loud when it''s time to open the window.'),
  ('ir-module', 7, 1, 'Copies the air conditioner remote, so Bơ can switch it off.')
) as l (device_slug, position, quantity, purpose)
join case_study cs on cs.slug = 'hanoi-study-room'
join device d on d.slug = l.device_slug
on conflict (case_study_id, device_id) do nothing;

-- ---------- Translations (FR, VI), from docs/cases/001-hanoi-study-room.md ----------
-- Re-running the seed updates them, so fixing a translation here and running db:seed is enough.

-- FR: case
insert into case_study_translation (case_study_id, lang, name, short_description, story_setting, story_problem, story_stakes, real_world_note, mission, location_name, cover_image_alt)
select cs.id, 'fr',
  'De l''air frais pour l''été des examens',
  'Minh révise l''examen d''entrée en seconde dans une petite chambre fermée à Hanoï. Le soir, il a sommeil et mal à la tête. Construis un robot de bureau qui surveille l''air pour lui.',
  E'C\'est le mois de juin à Hanoï. Dehors, l\'air est chaud et humide, souvent au-dessus de 35 °C, et les rues résonnent de motos jusque tard dans la nuit.\n\nMinh a 14 ans. Dans quelques semaines, il passe l\'examen d\'entrée en seconde, et les places dans les bons lycées publics sont très disputées. Alors chaque soir après le dîner, il s\'enferme dans sa petite chambre, ferme la fenêtre contre la chaleur et le bruit, allume le climatiseur et révise jusqu\'à onze heures.\n\nSur son bureau se trouve Bơ, le petit robot qu\'il a construit à partir d\'un kit le mois dernier. Pour l\'instant, Bơ ne fait que raconter des blagues.',
  E'Chaque soir, c\'est la même chose. À sept heures, Minh a l\'esprit vif. À neuf heures, il bâille, il a mal à la tête, et il lui faut trois essais pour le même exercice.\n\nSa mère pense qu\'il est simplement fatigué. Mais la chambre est petite, la fenêtre et la porte restent fermées pendant des heures, et chaque fois que Minh expire, il ajoute du dioxyde de carbone dans l\'air. Personne ne s\'en rend compte, car l\'air vicié n\'a pas de couleur et presque pas d\'odeur.\n\nEt quand Minh va enfin se coucher, ou sort chercher un en-cas en oubliant de l\'éteindre, le climatiseur tourne toute la nuit dans une pièce vide.',
  'Si rien ne change, Minh passera ses semaines de révision les plus importantes à moitié endormi, et sa mère paiera chaque nuit pour refroidir une pièce vide. L''été, c''est aussi la période où le réseau électrique de Hanoï est le plus sollicité : l''électricité gaspillée compte pour tout le monde.',
  'L''air extérieur contient environ 420 parties par million (ppm) de dioxyde de carbone. Dans une chambre fermée occupée par une personne, ce taux peut dépasser 1 000 ppm en quelques heures. De nombreuses recommandations pour les bâtiments visent à rester sous environ 1 000 ppm, et des études associent des niveaux plus élevés à la somnolence et à une moins bonne concentration.',
  'Fais briller et parler le robot quand l''air devient vicié, et éteins le climatiseur par infrarouge quand personne n''est au bureau depuis 10 minutes.',
  'Hanoï, Viêt Nam',
  'Vue de face de Bơ, le robot de bureau de Minh, construit avec le kit Butter Bot'
from case_study cs where cs.slug = 'hanoi-study-room'
on conflict (case_study_id, lang) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  story_setting = excluded.story_setting,
  story_problem = excluded.story_problem,
  story_stakes = excluded.story_stakes,
  real_world_note = excluded.real_world_note,
  mission = excluded.mission,
  location_name = excluded.location_name,
  cover_image_alt = excluded.cover_image_alt;

-- FR: characters, matched by position
insert into case_study_character_translation (character_id, lang, name, role, description)
select c.id, 'fr', v.name, v.role, v.description
from (values
  (1, 'Minh', 'Élève, 14 ans, prépare l''examen d''entrée en seconde', 'Travailleur, mais à neuf heures ses yeux se ferment sur son livre de maths.'),
  (2, 'Mme Lan', 'La mère de Minh', 'Elle travaille de longues journées. Elle s''inquiète pour la santé de Minh et pour la facture d''électricité.'),
  (3, 'Bơ', 'Le robot de bureau de Minh', 'Construit à partir d''un kit. Il sait parler, s''allumer et envoyer des signaux de télécommande, mais personne ne lui a encore rien appris d''utile.')
) as v (position, name, role, description)
join case_study cs on cs.slug = 'hanoi-study-room'
join case_study_character c on c.case_study_id = cs.id and c.position = v.position
on conflict (character_id, lang) do update set
  name = excluded.name, role = excluded.role, description = excluded.description;

-- FR: device catalogue
insert into device_translation (device_id, lang, name, short_description)
select d.id, 'fr', v.name, v.short_description
from (values
  ('gas-sensor', 'Capteur de gaz', 'Mesure les gaz dans l''air pour savoir s''il est frais ou vicié.'),
  ('temp-humidity-sensor', 'Capteur de température et d''humidité', 'Mesure la chaleur de l''air et la quantité d''eau qu''il contient.'),
  ('motion-sensor', 'Capteur de mouvement', 'Remarque quand quelque chose de chaud, comme une personne, bouge à proximité.'),
  ('robot-controller', 'Contrôleur du robot', 'Le petit ordinateur du robot : il lit les capteurs et décide quoi faire.'),
  ('led-module', 'Module LED', 'De petites lumières qui peuvent briller de différentes couleurs.'),
  ('speaker', 'Haut-parleur', 'Joue des sons et permet au robot de parler.'),
  ('ir-module', 'Émetteur infrarouge', 'Envoie des signaux lumineux invisibles, comme une télécommande de télé.')
) as v (slug, name, short_description)
join device d on d.slug = v.slug
on conflict (device_id, lang) do update set
  name = excluded.name, short_description = excluded.short_description;

-- FR: what each device does in this case
insert into case_study_device_translation (case_study_id, device_id, lang, purpose)
select csd.case_study_id, csd.device_id, 'fr', v.purpose
from (values
  ('gas-sensor', 'Indique à Bơ à quel point l''air de la chambre devient vicié.'),
  ('temp-humidity-sensor', 'Montre si la chambre est trop chaude ou trop humide pour bien travailler.'),
  ('motion-sensor', 'Remarque quand Minh est à son bureau et quand il est parti.'),
  ('robot-controller', 'Le cerveau de Bơ : il lit les capteurs et décide quoi faire.'),
  ('led-module', 'S''allume en vert, orange ou rouge pour voir la qualité de l''air d''un coup d''œil.'),
  ('speaker', 'Bơ annonce à voix haute qu''il est temps d''ouvrir la fenêtre.'),
  ('ir-module', 'Copie la télécommande du climatiseur pour que Bơ puisse l''éteindre.')
) as v (slug, purpose)
join case_study cs on cs.slug = 'hanoi-study-room'
join device d on d.slug = v.slug
join case_study_device csd on csd.case_study_id = cs.id and csd.device_id = d.id
on conflict (case_study_id, device_id, lang) do update set purpose = excluded.purpose;

-- VI: case
insert into case_study_translation (case_study_id, lang, name, short_description, story_setting, story_problem, story_stakes, real_world_note, mission, location_name, cover_image_alt)
select cs.id, 'vi',
  'Không khí trong lành cho mùa thi',
  'Minh ôn thi vào lớp 10 trong căn phòng nhỏ đóng kín ở Hà Nội. Đến tối, cậu buồn ngủ và đau đầu. Hãy chế tạo một chú robot để bàn giúp cậu theo dõi không khí.',
  E'Tháng Sáu ở Hà Nội. Bên ngoài, không khí nóng và ẩm, thường trên 35°C, và đường phố ồn ào tiếng xe máy đến tận khuya.\n\nMinh 14 tuổi. Vài tuần nữa cậu sẽ thi vào lớp 10, và mỗi suất vào các trường công lập tốt đều phải cạnh tranh gay gắt. Vì thế, tối nào ăn cơm xong cậu cũng vào căn phòng nhỏ của mình, đóng cửa sổ để tránh nóng và ồn, bật điều hòa và học đến mười một giờ.\n\nTrên bàn học là Bơ, chú robot nhỏ cậu tự lắp từ một bộ kit tháng trước. Đến giờ, Bơ mới chỉ biết kể chuyện cười.',
  E'Tối nào cũng vậy. Lúc bảy giờ, Minh còn rất tỉnh táo. Đến chín giờ, cậu ngáp liên tục, đầu đau nhức, và một bài tập phải làm đến ba lần mới xong.\n\nMẹ cậu nghĩ cậu chỉ mệt thôi. Nhưng căn phòng nhỏ, cửa sổ và cửa ra vào đóng kín hàng giờ liền, và mỗi hơi thở của Minh lại thải thêm khí cacbonic (CO2) vào không khí. Không ai nhận ra, vì không khí ngột ngạt không có màu và gần như không có mùi.\n\nVà khi Minh đi ngủ, hoặc ra ngoài ăn vặt mà quên tắt, chiếc điều hòa vẫn chạy suốt đêm trong căn phòng trống.',
  'Nếu không có gì thay đổi, Minh sẽ trải qua những tuần ôn thi quan trọng nhất trong trạng thái nửa tỉnh nửa mê, còn mẹ cậu thì tốn tiền làm mát một căn phòng trống mỗi đêm. Mùa hè cũng là lúc lưới điện Hà Nội chịu tải nặng nhất, nên điện lãng phí ảnh hưởng đến tất cả mọi người.',
  'Không khí ngoài trời chứa khoảng 420 phần triệu (ppm) khí cacbonic. Trong một phòng ngủ đóng kín có một người, mức này có thể vượt 1.000 ppm chỉ sau vài giờ. Nhiều hướng dẫn về tòa nhà đặt mục tiêu giữ dưới khoảng 1.000 ppm, và các nghiên cứu đã liên hệ mức cao hơn với tình trạng buồn ngủ và kém tập trung.',
  'Làm cho robot phát sáng và lên tiếng khi không khí trở nên ngột ngạt, và tắt điều hòa bằng hồng ngoại khi không có ai ở bàn học trong 10 phút.',
  'Hà Nội, Việt Nam',
  'Mặt trước của Bơ, chú robot để bàn của Minh, lắp từ bộ kit Butter Bot'
from case_study cs where cs.slug = 'hanoi-study-room'
on conflict (case_study_id, lang) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  story_setting = excluded.story_setting,
  story_problem = excluded.story_problem,
  story_stakes = excluded.story_stakes,
  real_world_note = excluded.real_world_note,
  mission = excluded.mission,
  location_name = excluded.location_name,
  cover_image_alt = excluded.cover_image_alt;

-- VI: characters, matched by position
insert into case_study_character_translation (character_id, lang, name, role, description)
select c.id, 'vi', v.name, v.role, v.description
from (values
  (1, 'Minh', 'Học sinh 14 tuổi, đang ôn thi vào lớp 10', 'Chăm chỉ, nhưng đến chín giờ tối mắt cậu cứ díp lại trên quyển sách toán.'),
  (2, 'Cô Lan', 'Mẹ của Minh', 'Làm việc cả ngày dài. Cô lo cho sức khỏe của Minh và cả hóa đơn tiền điện.'),
  (3, 'Bơ', 'Robot để bàn của Minh', 'Được lắp từ một bộ kit. Bơ biết nói, phát sáng và gửi tín hiệu điều khiển từ xa, nhưng chưa ai dạy nó điều gì hữu ích cả.')
) as v (position, name, role, description)
join case_study cs on cs.slug = 'hanoi-study-room'
join case_study_character c on c.case_study_id = cs.id and c.position = v.position
on conflict (character_id, lang) do update set
  name = excluded.name, role = excluded.role, description = excluded.description;

-- VI: device catalogue
insert into device_translation (device_id, lang, name, short_description)
select d.id, 'vi', v.name, v.short_description
from (values
  ('gas-sensor', 'Cảm biến khí', 'Đo các loại khí trong không khí để biết không khí trong lành hay ngột ngạt.'),
  ('temp-humidity-sensor', 'Cảm biến nhiệt độ và độ ẩm', 'Đo không khí nóng đến đâu và chứa bao nhiêu hơi nước.'),
  ('motion-sensor', 'Cảm biến chuyển động', 'Nhận ra khi có vật ấm, như con người, di chuyển ở gần.'),
  ('robot-controller', 'Bộ điều khiển robot', 'Máy tính nhỏ của robot: đọc cảm biến và quyết định phải làm gì.'),
  ('led-module', 'Mô-đun LED', 'Những bóng đèn nhỏ có thể sáng nhiều màu khác nhau.'),
  ('speaker', 'Loa', 'Phát âm thanh và giúp robot nói được.'),
  ('ir-module', 'Bộ phát hồng ngoại', 'Gửi tín hiệu ánh sáng vô hình, giống như điều khiển TV.')
) as v (slug, name, short_description)
join device d on d.slug = v.slug
on conflict (device_id, lang) do update set
  name = excluded.name, short_description = excluded.short_description;

-- VI: what each device does in this case
insert into case_study_device_translation (case_study_id, device_id, lang, purpose)
select csd.case_study_id, csd.device_id, 'vi', v.purpose
from (values
  ('gas-sensor', 'Cho Bơ biết không khí trong phòng đang ngột ngạt đến mức nào.'),
  ('temp-humidity-sensor', 'Cho biết phòng có quá nóng hay quá ẩm để học tốt không.'),
  ('motion-sensor', 'Nhận ra khi Minh ngồi ở bàn học và khi cậu đã rời đi.'),
  ('robot-controller', 'Bộ não của Bơ: đọc các cảm biến và quyết định phải làm gì.'),
  ('led-module', 'Sáng xanh, cam hoặc đỏ để Minh nhìn qua là biết chất lượng không khí.'),
  ('speaker', 'Bơ nói to khi đến lúc cần mở cửa sổ.'),
  ('ir-module', 'Sao chép điều khiển điều hòa để Bơ có thể tắt nó.')
) as v (slug, purpose)
join case_study cs on cs.slug = 'hanoi-study-room'
join device d on d.slug = v.slug
join case_study_device csd on csd.case_study_id = cs.id and csd.device_id = d.id
on conflict (case_study_id, device_id, lang) do update set purpose = excluded.purpose;
