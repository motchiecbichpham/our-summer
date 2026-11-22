insert into kit (slug, name, maker, url) values
  ('butter-bot', 'Butter Bot', 'CircuitMess', 'https://circuitmess.com/fr-en/bundles/butter-bot')
on conflict (slug) do nothing;

insert into device (slug, name, kind, short_description, icon, translations) values
  ('gas-sensor', 'Gas sensor', 'sensor', 'Measures gases in the air to tell how fresh or stale it is.', 'wind',
    $json${"fr": {"name": "Capteur de gaz", "short_description": "Mesure les gaz dans l'air pour savoir s'il est frais ou vicié."}, "vi": {"name": "Cảm biến khí", "short_description": "Đo các loại khí trong không khí để biết không khí trong lành hay ngột ngạt."}}$json$::jsonb),
  ('temp-humidity-sensor', 'Temperature & humidity sensor', 'sensor', 'Measures how hot the air is and how much water it holds.', 'thermometer',
    $json${"fr": {"name": "Capteur de température et d'humidité", "short_description": "Mesure la chaleur de l'air et la quantité d'eau qu'il contient."}, "vi": {"name": "Cảm biến nhiệt độ và độ ẩm", "short_description": "Đo không khí nóng đến đâu và chứa bao nhiêu hơi nước."}}$json$::jsonb),
  ('motion-sensor', 'Motion sensor', 'sensor', 'Notices when something warm, like a person, moves nearby.', 'motion',
    $json${"fr": {"name": "Capteur de mouvement", "short_description": "Remarque quand quelque chose de chaud, comme une personne, bouge à proximité."}, "vi": {"name": "Cảm biến chuyển động", "short_description": "Nhận ra khi có vật ấm, như con người, di chuyển ở gần."}}$json$::jsonb),
  ('robot-controller', 'Robot controller', 'controller', 'The robot''s small computer: it reads the sensors and decides what to do.', 'chip',
    $json${"fr": {"name": "Contrôleur du robot", "short_description": "Le petit ordinateur du robot : il lit les capteurs et décide quoi faire."}, "vi": {"name": "Bộ điều khiển robot", "short_description": "Máy tính nhỏ của robot: đọc cảm biến và quyết định phải làm gì."}}$json$::jsonb),
  ('led-module', 'LED module', 'actuator', 'Small lights that can glow in different colours.', 'light',
    $json${"fr": {"name": "Module LED", "short_description": "De petites lumières qui peuvent briller de différentes couleurs."}, "vi": {"name": "Mô-đun LED", "short_description": "Những bóng đèn nhỏ có thể sáng nhiều màu khác nhau."}}$json$::jsonb),
  ('speaker', 'Speaker', 'actuator', 'Plays sounds and lets the robot talk.', 'speaker',
    $json${"fr": {"name": "Haut-parleur", "short_description": "Joue des sons et permet au robot de parler."}, "vi": {"name": "Loa", "short_description": "Phát âm thanh và giúp robot nói được."}}$json$::jsonb),
  ('ir-module', 'Infrared transmitter', 'actuator', 'Sends invisible light signals, like a TV remote.', 'remote',
    $json${"fr": {"name": "Émetteur infrarouge", "short_description": "Envoie des signaux lumineux invisibles, comme une télécommande de télé."}, "vi": {"name": "Bộ phát hồng ngoại", "short_description": "Gửi tín hiệu ánh sáng vô hình, giống như điều khiển TV."}}$json$::jsonb)
on conflict (slug) do update set translations = excluded.translations;


insert into case_study (
  slug, name, short_description, story_setting, story_problem, story_stakes, real_world_note, mission,
  cover_image_alt, location_name, country_code, domain, age_group, difficulty,
  estimated_minutes, status, sort_order, kit_id, translations, characters, devices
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
  'Front view of Bơ, Minh''s desk robot, built from the Butter Bot kit',
  'Hanoi, Vietnam',
  'VN',
  'smart_home',
  'secondary',
  1,
  45,
  'published',
  10,
  kit.id,
  $json${
    "fr": {
      "name": "De l'air frais pour l'été des examens",
      "short_description": "Minh révise l'examen d'entrée en seconde dans une petite chambre fermée à Hanoï. Le soir, il a sommeil et mal à la tête. Construis un robot de bureau qui surveille l'air pour lui.",
      "story_setting": "C'est le mois de juin à Hanoï. Dehors, l'air est chaud et humide, souvent au-dessus de 35 °C, et les rues résonnent de motos jusque tard dans la nuit.\n\nMinh a 14 ans. Dans quelques semaines, il passe l'examen d'entrée en seconde, et les places dans les bons lycées publics sont très disputées. Alors chaque soir après le dîner, il s'enferme dans sa petite chambre, ferme la fenêtre contre la chaleur et le bruit, allume le climatiseur et révise jusqu'à onze heures.\n\nSur son bureau se trouve Bơ, le petit robot qu'il a construit à partir d'un kit le mois dernier. Pour l'instant, Bơ ne fait que raconter des blagues.",
      "story_problem": "Chaque soir, c'est la même chose. À sept heures, Minh a l'esprit vif. À neuf heures, il bâille, il a mal à la tête, et il lui faut trois essais pour le même exercice.\n\nSa mère pense qu'il est simplement fatigué. Mais la chambre est petite, la fenêtre et la porte restent fermées pendant des heures, et chaque fois que Minh expire, il ajoute du dioxyde de carbone dans l'air. Personne ne s'en rend compte, car l'air vicié n'a pas de couleur et presque pas d'odeur.\n\nEt quand Minh va enfin se coucher, ou sort chercher un en-cas en oubliant de l'éteindre, le climatiseur tourne toute la nuit dans une pièce vide.",
      "story_stakes": "Si rien ne change, Minh passera ses semaines de révision les plus importantes à moitié endormi, et sa mère paiera chaque nuit pour refroidir une pièce vide. L'été, c'est aussi la période où le réseau électrique de Hanoï est le plus sollicité : l'électricité gaspillée compte pour tout le monde.",
      "real_world_note": "L'air extérieur contient environ 420 parties par million (ppm) de dioxyde de carbone. Dans une chambre fermée occupée par une personne, ce taux peut dépasser 1 000 ppm en quelques heures. De nombreuses recommandations pour les bâtiments visent à rester sous environ 1 000 ppm, et des études associent des niveaux plus élevés à la somnolence et à une moins bonne concentration.",
      "mission": "Fais briller et parler le robot quand l'air devient vicié, et éteins le climatiseur par infrarouge quand personne n'est au bureau depuis 10 minutes.",
      "location_name": "Hanoï, Viêt Nam",
      "cover_image_alt": "Vue de face de Bơ, le robot de bureau de Minh, construit avec le kit Butter Bot"
    },
    "vi": {
      "name": "Không khí trong lành cho mùa thi",
      "short_description": "Minh ôn thi vào lớp 10 trong căn phòng nhỏ đóng kín ở Hà Nội. Đến tối, cậu buồn ngủ và đau đầu. Hãy chế tạo một chú robot để bàn giúp cậu theo dõi không khí.",
      "story_setting": "Tháng Sáu ở Hà Nội. Bên ngoài, không khí nóng và ẩm, thường trên 35°C, và đường phố ồn ào tiếng xe máy đến tận khuya.\n\nMinh 14 tuổi. Vài tuần nữa cậu sẽ thi vào lớp 10, và mỗi suất vào các trường công lập tốt đều phải cạnh tranh gay gắt. Vì thế, tối nào ăn cơm xong cậu cũng vào căn phòng nhỏ của mình, đóng cửa sổ để tránh nóng và ồn, bật điều hòa và học đến mười một giờ.\n\nTrên bàn học là Bơ, chú robot nhỏ cậu tự lắp từ một bộ kit tháng trước. Đến giờ, Bơ mới chỉ biết kể chuyện cười.",
      "story_problem": "Tối nào cũng vậy. Lúc bảy giờ, Minh còn rất tỉnh táo. Đến chín giờ, cậu ngáp liên tục, đầu đau nhức, và một bài tập phải làm đến ba lần mới xong.\n\nMẹ cậu nghĩ cậu chỉ mệt thôi. Nhưng căn phòng nhỏ, cửa sổ và cửa ra vào đóng kín hàng giờ liền, và mỗi hơi thở của Minh lại thải thêm khí cacbonic (CO2) vào không khí. Không ai nhận ra, vì không khí ngột ngạt không có màu và gần như không có mùi.\n\nVà khi Minh đi ngủ, hoặc ra ngoài ăn vặt mà quên tắt, chiếc điều hòa vẫn chạy suốt đêm trong căn phòng trống.",
      "story_stakes": "Nếu không có gì thay đổi, Minh sẽ trải qua những tuần ôn thi quan trọng nhất trong trạng thái nửa tỉnh nửa mê, còn mẹ cậu thì tốn tiền làm mát một căn phòng trống mỗi đêm. Mùa hè cũng là lúc lưới điện Hà Nội chịu tải nặng nhất, nên điện lãng phí ảnh hưởng đến tất cả mọi người.",
      "real_world_note": "Không khí ngoài trời chứa khoảng 420 phần triệu (ppm) khí cacbonic. Trong một phòng ngủ đóng kín có một người, mức này có thể vượt 1.000 ppm chỉ sau vài giờ. Nhiều hướng dẫn về tòa nhà đặt mục tiêu giữ dưới khoảng 1.000 ppm, và các nghiên cứu đã liên hệ mức cao hơn với tình trạng buồn ngủ và kém tập trung.",
      "mission": "Làm cho robot phát sáng và lên tiếng khi không khí trở nên ngột ngạt, và tắt điều hòa bằng hồng ngoại khi không có ai ở bàn học trong 10 phút.",
      "location_name": "Hà Nội, Việt Nam",
      "cover_image_alt": "Mặt trước của Bơ, chú robot để bàn của Minh, lắp từ bộ kit Butter Bot"
    }
  }$json$::jsonb,
  $json$[
    {"name": "Minh", "role": "Student, 14, preparing for the grade 10 exam", "description": "Hard-working, but by nine o'clock his eyes close over his maths book.", "avatar_url": null, "translations": {"fr": {"name": "Minh", "role": "Élève, 14 ans, prépare l'examen d'entrée en seconde", "description": "Travailleur, mais à neuf heures ses yeux se ferment sur son livre de maths."}, "vi": {"name": "Minh", "role": "Học sinh 14 tuổi, đang ôn thi vào lớp 10", "description": "Chăm chỉ, nhưng đến chín giờ tối mắt cậu cứ díp lại trên quyển sách toán."}}},
    {"name": "Mrs. Lan", "role": "Minh's mother", "description": "Works long days. She worries about Minh's health and about the electricity bill.", "avatar_url": null, "translations": {"fr": {"name": "Mme Lan", "role": "La mère de Minh", "description": "Elle travaille de longues journées. Elle s'inquiète pour la santé de Minh et pour la facture d'électricité."}, "vi": {"name": "Cô Lan", "role": "Mẹ của Minh", "description": "Làm việc cả ngày dài. Cô lo cho sức khỏe của Minh và cả hóa đơn tiền điện."}}},
    {"name": "Bơ", "role": "Minh's desk robot", "description": "Built from a kit. It can talk, glow and send remote-control signals, but nobody has taught it anything useful yet.", "avatar_url": null, "translations": {"fr": {"name": "Bơ", "role": "Le robot de bureau de Minh", "description": "Construit à partir d'un kit. Il sait parler, s'allumer et envoyer des signaux de télécommande, mais personne ne lui a encore rien appris d'utile."}, "vi": {"name": "Bơ", "role": "Robot để bàn của Minh", "description": "Được lắp từ một bộ kit. Bơ biết nói, phát sáng và gửi tín hiệu điều khiển từ xa, nhưng chưa ai dạy nó điều gì hữu ích cả."}}}
  ]$json$::jsonb,
  $json$[
    {"device": "gas-sensor", "quantity": 1, "purpose": "Tells Bơ how stale the air in the room is getting.", "translations": {"fr": {"purpose": "Indique à Bơ à quel point l'air de la chambre devient vicié."}, "vi": {"purpose": "Cho Bơ biết không khí trong phòng đang ngột ngạt đến mức nào."}}},
    {"device": "temp-humidity-sensor", "quantity": 1, "purpose": "Shows whether the room is too hot or too damp to study well.", "translations": {"fr": {"purpose": "Montre si la chambre est trop chaude ou trop humide pour bien travailler."}, "vi": {"purpose": "Cho biết phòng có quá nóng hay quá ẩm để học tốt không."}}},
    {"device": "motion-sensor", "quantity": 1, "purpose": "Notices when Minh is at his desk and when he has left.", "translations": {"fr": {"purpose": "Remarque quand Minh est à son bureau et quand il est parti."}, "vi": {"purpose": "Nhận ra khi Minh ngồi ở bàn học và khi cậu đã rời đi."}}},
    {"device": "robot-controller", "quantity": 1, "purpose": "Bơ's brain: reads the sensors and decides what to do.", "translations": {"fr": {"purpose": "Le cerveau de Bơ : il lit les capteurs et décide quoi faire."}, "vi": {"purpose": "Bộ não của Bơ: đọc các cảm biến và quyết định phải làm gì."}}},
    {"device": "led-module", "quantity": 1, "purpose": "Glows green, orange or red so Minh can see the air quality at a glance.", "translations": {"fr": {"purpose": "S'allume en vert, orange ou rouge pour voir la qualité de l'air d'un coup d'œil."}, "vi": {"purpose": "Sáng xanh, cam hoặc đỏ để Minh nhìn qua là biết chất lượng không khí."}}},
    {"device": "speaker", "quantity": 1, "purpose": "Bơ says out loud when it's time to open the window.", "translations": {"fr": {"purpose": "Bơ annonce à voix haute qu'il est temps d'ouvrir la fenêtre."}, "vi": {"purpose": "Bơ nói to khi đến lúc cần mở cửa sổ."}}},
    {"device": "ir-module", "quantity": 1, "purpose": "Copies the air conditioner remote, so Bơ can switch it off.", "translations": {"fr": {"purpose": "Copie la télécommande du climatiseur pour que Bơ puisse l'éteindre."}, "vi": {"purpose": "Sao chép điều khiển điều hòa để Bơ có thể tắt nó."}}}
  ]$json$::jsonb
from kit where kit.slug = 'butter-bot'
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
