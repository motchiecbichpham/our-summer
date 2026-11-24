# Case 1: Fresh air for exam summer

> **2026-11-24:** this case was removed from the database and the seeds while the IoT lab is rebuilt. Its devices will be Device Hub objects. The story below is kept for the rebuild.

Status: **approved 2026-11-21**, seeded in `server/db/seeds/001_hanoi-study-room.sql` in EN, FR and VI.

Kit: **CircuitMess Butter Bot** (<https://circuitmess.com/fr-en/bundles/butter-bot>). The story only uses what the kit really has. The kit's Rick and Morty theme is not used: the story, the characters and the robot's name are our own.

## What the kit has (from the product page)

| Part | Used in this case? |
| ---- | ------------------ |
| The robot: camera, microphones, voice (it talks), moves on the desk, pairs with a phone | Voice, yes. Camera, microphones, driving and phone: not yet, kept for later cases |
| Remote controller with a live camera view | No |
| **Gas sensor** (air quality / CO2) | **Yes** |
| **Temperature and humidity sensor** | **Yes** |
| **Motion sensor** | **Yes** |
| **LED module** | **Yes** |
| **IR module** (records and replays a TV or air conditioner remote) | **Yes** |
| Perf board for your own inventions | No |
| Programming: CircuitBlocks (blocks that generate Arduino code) | Matches our "no code yet" approach: students connect blocks, not text |

**Not stated on the page:** the board inside, motor and battery specs, the exact gas sensor model, target age and build time. Many low-cost gas sensors *estimate* CO2 from other gases rather than measuring it directly. The story only says "how stale the air is" for this reason, so it stays true either way.

## The case

| Field | Value | Limit |
| ----- | ----- | ----- |
| `slug` | `hanoi-study-room` | |
| `name` | Fresh air for exam summer | 25 / 80 |
| `short_description` | Minh studies for the grade 10 exam in a small, closed bedroom in Hanoi. By evening he is sleepy and has a headache. Build a desk robot that keeps an eye on the air for him. | 172 / 240 |
| `mission` | Make the robot glow and speak when the air gets stale, and turn the air conditioner off by infrared when nobody has been at the desk for 10 minutes. | 148 / 300 |
| `location_name` / `country_code` | Hanoi, Vietnam / `VN` | |
| `domain` | `smart_home` | |
| `age_group` / `difficulty` | `secondary` / 1 | |
| `estimated_minutes` | 45 | |
| cover image | `case_study.cover_image`, seeded by `server/db/seeds/011_hanoi-study-room-images.sql` | |
| `cover_image_alt` | Front view of Bơ, Minh's desk robot, built from the Butter Bot kit | |

### `story_setting` (535 / 1000)

> It is June in Hanoi. Outside, the air is hot and wet, often above 35°C, and the streets are loud with motorbikes until late at night.
>
> Minh is 14. In a few weeks he takes the grade 10 entrance exam, and every place at the good public high schools is fought for. So every evening after dinner he shuts himself in his small bedroom, closes the window against the heat and the noise, turns on the air conditioner, and studies until eleven.
>
> On his desk sits Bơ, the little robot he built from a kit last month. So far Bơ only tells jokes.

### Characters

| `position` | `name` | `role` | `description` |
| ---------- | ------ | ------ | ------------- |
| 1 | Minh | Student, 14, preparing for the grade 10 exam | Hard-working, but by nine o'clock his eyes close over his maths book. |
| 2 | Mrs. Lan | Minh's mother | Works long days. She worries about Minh's health and about the electricity bill. |
| 3 | Bơ | Minh's desk robot | Built from a kit. It can talk, glow and send remote-control signals, but nobody has taught it anything useful yet. |

### `story_problem` (504 / 1000)

> Every evening goes the same way. At seven Minh feels sharp. By nine he is yawning, his head aches, and the same exercise takes three tries.
>
> His mother thinks he is just tired. But the room is small, the window and door are shut for hours, and every breath Minh lets out adds carbon dioxide to the air. Nobody notices, because stale air has no colour and almost no smell.
>
> And when Minh finally goes to bed, or leaves for a snack and forgets, the air conditioner keeps running in an empty room all night.

### `story_stakes` (254 / 500)

> If nothing changes, Minh spends his most important study weeks half asleep, and his mother pays for cooling an empty room every night. Hanoi summers are also when the city's power grid is under the most strain, so wasted electricity matters for everyone.

### `real_world_note` (293 / 500)

> Outdoor air has about 420 parts per million (ppm) of carbon dioxide. In a closed bedroom with one person, it can climb past 1,000 ppm within a few hours. Many building guidelines aim to stay below about 1,000 ppm, and studies have linked higher levels with sleepiness and weaker concentration.

**Facts to check before publishing:** outdoor CO2 is around 420 ppm (2024 global average). The 1,000 ppm guideline is widely used, but it is a ventilation rule of thumb, not a health limit. The research link to concentration is real but debated, and the wording above stays careful for that reason. The power-grid strain is real: Northern Vietnam had power cuts in June 2023. I can add sources.

### Devices (`case_study.devices`)

New catalogue entries, named generically so other cases can reuse them:

| `position` | Device (`slug`) | `kind` | `quantity` | `purpose` (≤160) |
| ---------- | --------------- | ------ | ---------- | ---------------- |
| 1 | Gas sensor (`gas-sensor`) | sensor | 1 | Tells Bơ how stale the air in the room is getting. |
| 2 | Temperature & humidity sensor (`temp-humidity-sensor`) | sensor | 1 | Shows whether the room is too hot or too damp to study well. |
| 3 | Motion sensor (`motion-sensor`) | sensor | 1 | Notices when Minh is at his desk and when he has left. |
| 4 | Robot controller (`robot-controller`) | controller | 1 | Bơ's brain: reads the sensors and decides what to do. |
| 5 | LED module (`led-module`) | actuator | 1 | Glows green, orange or red so Minh can see the air quality at a glance. |
| 6 | Speaker (`speaker`) | actuator | 1 | Bơ says out loud when it's time to open the window. |
| 7 | Infrared transmitter (`ir-module`) | actuator | 1 | Copies the air conditioner remote, so Bơ can switch it off. |

Catalogue descriptions (`device.short_description`, ≤160), needed for the new devices:

| Device | `short_description` |
| ------ | ------------------- |
| `gas-sensor` | Measures gases in the air to tell how fresh or stale it is. |
| `temp-humidity-sensor` | Measures how hot the air is and how much water it holds. |
| `motion-sensor` | Notices when something warm, like a person, moves nearby. |
| `robot-controller` | The robot's small computer: it reads the sensors and decides what to do. |
| `led-module` | Small lights that can glow in different colours. |
| `speaker` | Plays sounds and lets the robot talk. |
| `ir-module` | Sends invisible light signals, like a TV remote. |

The rules students will build, in later lessons:
1. **Air:** good → green. Getting stale → orange. Stale → red and Bơ speaks.
2. **Away:** no motion for 10 minutes → IR "off" to the air conditioner.

## Simulation (draft, to check against the photo)

The start board and the finished build for the mission (see [the simulation spec](../specs/practice-simulation.md)).
Seeded by `server/db/seeds/007_hanoi-study-room-simulation.sql`. Anchors live in `client/src/three/kits/butterBot.ts`.

**These goal facts are provisional.** They follow our 3D model of the kit, not the real build guide. Check them against the photo of the finished Butter Bot (or the kit's build guide) and fix the seed and the anchors if they differ.

**Start (out of the box):** the five modules are snapped into the module panel (`attach` → module panel · `slot-led`, `slot-temp`, `slot-gas`, `slot-pir`, `slot-ir`). The speaker is in the tray.

**Goal (9 facts):**

| # | `action` | Subject | Target |
| - | -------- | ------- | ------ |
| 1 | `insert` | gas sensor | robot controller · `slot-1` (the module port under the head) |
| 2 | `attach` | temperature & humidity sensor | robot controller · `spot-left` |
| 3 | `attach` | motion sensor | robot controller · `spot-right` |
| 4 | `attach` | LED module | robot controller · `spot-top` |
| 5 | `connect` | infrared transmitter | robot controller · `connector-front` |
| 6 | `mount` | speaker | robot controller · `mount-back` |
| 7 | `tighten` | speaker · `screw-1` | |
| 8 | `plug_in` | speaker · `plug` | robot controller · `port-1` |
| 9 | `push` | robot controller · `power` | |

## Where it lives

- **Seed:** `server/db/seeds/001_hanoi-study-room.sql` adds the kit, the 7 devices, the case, its 3 characters and its device links. `007_hanoi-study-room-simulation.sql` adds the simulation facts above.
- **Cover image:** stored in `case_study.cover_image` (seed `011_hanoi-study-room-images.sql`), a front view of the robot rendered from our own 3D model (`client/tools/kit-cover.html`, see `client/tools/README.md`). No product photos are used.

## Decisions (2026-11-21)

1. **Story angle:** stale air plus a forgotten air conditioner, in a Hanoi exam-prep bedroom.
2. **Robot name:** "Bơ".
3. **Kit:** a `kit` table, and the card shows "Kit: CircuitMess Butter Bot".
4. **Device names:** generic.
5. **Language:** I draft FR and VI (below) for you to check.

## Translations (draft, please check)

French speaks to the student as *tu*, like the interface. Vietnamese uses *bạn* for the student and *cậu* for Minh. Names stay the same, except Mrs. Lan (*Mme Lan*, *Cô Lan*).

**Where they are stored:** the translation tables (see [translations](../data-model/translations.md)). The seed is generated from the tables below, so keep this doc and the seed in step when fixing a translation.

### French (FR)

| Field | Text |
| ----- | ---- |
| `name` | De l'air frais pour l'été des examens |
| `short_description` | Minh révise l'examen d'entrée en seconde dans une petite chambre fermée à Hanoï. Le soir, il a sommeil et mal à la tête. Construis un robot de bureau qui surveille l'air pour lui. |
| `mission` | Fais briller et parler le robot quand l'air devient vicié, et éteins le climatiseur par infrarouge quand personne n'est au bureau depuis 10 minutes. |
| `location_name` | Hanoï, Viêt Nam |
| `cover_image_alt` | Vue de face de Bơ, le robot de bureau de Minh, construit avec le kit Butter Bot |

**`story_setting`**

> C'est le mois de juin à Hanoï. Dehors, l'air est chaud et humide, souvent au-dessus de 35 °C, et les rues résonnent de motos jusque tard dans la nuit.
>
> Minh a 14 ans. Dans quelques semaines, il passe l'examen d'entrée en seconde, et les places dans les bons lycées publics sont très disputées. Alors chaque soir après le dîner, il s'enferme dans sa petite chambre, ferme la fenêtre contre la chaleur et le bruit, allume le climatiseur et révise jusqu'à onze heures.
>
> Sur son bureau se trouve Bơ, le petit robot qu'il a construit à partir d'un kit le mois dernier. Pour l'instant, Bơ ne fait que raconter des blagues.

**`story_problem`**

> Chaque soir, c'est la même chose. À sept heures, Minh a l'esprit vif. À neuf heures, il bâille, il a mal à la tête, et il lui faut trois essais pour le même exercice.
>
> Sa mère pense qu'il est simplement fatigué. Mais la chambre est petite, la fenêtre et la porte restent fermées pendant des heures, et chaque fois que Minh expire, il ajoute du dioxyde de carbone dans l'air. Personne ne s'en rend compte, car l'air vicié n'a pas de couleur et presque pas d'odeur.
>
> Et quand Minh va enfin se coucher, ou sort chercher un en-cas en oubliant de l'éteindre, le climatiseur tourne toute la nuit dans une pièce vide.

**`story_stakes`**

> Si rien ne change, Minh passera ses semaines de révision les plus importantes à moitié endormi, et sa mère paiera chaque nuit pour refroidir une pièce vide. L'été, c'est aussi la période où le réseau électrique de Hanoï est le plus sollicité : l'électricité gaspillée compte pour tout le monde.

**`real_world_note`**

> L'air extérieur contient environ 420 parties par million (ppm) de dioxyde de carbone. Dans une chambre fermée occupée par une personne, ce taux peut dépasser 1 000 ppm en quelques heures. De nombreuses recommandations pour les bâtiments visent à rester sous environ 1 000 ppm, et des études associent des niveaux plus élevés à la somnolence et à une moins bonne concentration.

**Characters**

| `name` | `role` | `description` |
| ------ | ------ | ------------- |
| Minh | Élève, 14 ans, prépare l'examen d'entrée en seconde | Travailleur, mais à neuf heures ses yeux se ferment sur son livre de maths. |
| Mme Lan | La mère de Minh | Elle travaille de longues journées. Elle s'inquiète pour la santé de Minh et pour la facture d'électricité. |
| Bơ | Le robot de bureau de Minh | Construit à partir d'un kit. Il sait parler, s'allumer et envoyer des signaux de télécommande, mais personne ne lui a encore rien appris d'utile. |

**Devices**

| Device | `name` | `short_description` | `purpose` in this case |
| ------ | ------ | ------------------- | ---------------------- |
| `gas-sensor` | Capteur de gaz | Mesure les gaz dans l'air pour savoir s'il est frais ou vicié. | Indique à Bơ à quel point l'air de la chambre devient vicié. |
| `temp-humidity-sensor` | Capteur de température et d'humidité | Mesure la chaleur de l'air et la quantité d'eau qu'il contient. | Montre si la chambre est trop chaude ou trop humide pour bien travailler. |
| `motion-sensor` | Capteur de mouvement | Remarque quand quelque chose de chaud, comme une personne, bouge à proximité. | Remarque quand Minh est à son bureau et quand il est parti. |
| `robot-controller` | Contrôleur du robot | Le petit ordinateur du robot : il lit les capteurs et décide quoi faire. | Le cerveau de Bơ : il lit les capteurs et décide quoi faire. |
| `led-module` | Module LED | De petites lumières qui peuvent briller de différentes couleurs. | S'allume en vert, orange ou rouge pour voir la qualité de l'air d'un coup d'œil. |
| `speaker` | Haut-parleur | Joue des sons et permet au robot de parler. | Bơ annonce à voix haute qu'il est temps d'ouvrir la fenêtre. |
| `ir-module` | Émetteur infrarouge | Envoie des signaux lumineux invisibles, comme une télécommande de télé. | Copie la télécommande du climatiseur pour que Bơ puisse l'éteindre. |

### Vietnamese (VI)

| Field | Text |
| ----- | ---- |
| `name` | Không khí trong lành cho mùa thi |
| `short_description` | Minh ôn thi vào lớp 10 trong căn phòng nhỏ đóng kín ở Hà Nội. Đến tối, cậu buồn ngủ và đau đầu. Hãy chế tạo một chú robot để bàn giúp cậu theo dõi không khí. |
| `mission` | Làm cho robot phát sáng và lên tiếng khi không khí trở nên ngột ngạt, và tắt điều hòa bằng hồng ngoại khi không có ai ở bàn học trong 10 phút. |
| `location_name` | Hà Nội, Việt Nam |
| `cover_image_alt` | Mặt trước của Bơ, chú robot để bàn của Minh, lắp từ bộ kit Butter Bot |

**`story_setting`**

> Tháng Sáu ở Hà Nội. Bên ngoài, không khí nóng và ẩm, thường trên 35°C, và đường phố ồn ào tiếng xe máy đến tận khuya.
>
> Minh 14 tuổi. Vài tuần nữa cậu sẽ thi vào lớp 10, và mỗi suất vào các trường công lập tốt đều phải cạnh tranh gay gắt. Vì thế, tối nào ăn cơm xong cậu cũng vào căn phòng nhỏ của mình, đóng cửa sổ để tránh nóng và ồn, bật điều hòa và học đến mười một giờ.
>
> Trên bàn học là Bơ, chú robot nhỏ cậu tự lắp từ một bộ kit tháng trước. Đến giờ, Bơ mới chỉ biết kể chuyện cười.

**`story_problem`**

> Tối nào cũng vậy. Lúc bảy giờ, Minh còn rất tỉnh táo. Đến chín giờ, cậu ngáp liên tục, đầu đau nhức, và một bài tập phải làm đến ba lần mới xong.
>
> Mẹ cậu nghĩ cậu chỉ mệt thôi. Nhưng căn phòng nhỏ, cửa sổ và cửa ra vào đóng kín hàng giờ liền, và mỗi hơi thở của Minh lại thải thêm khí cacbonic (CO2) vào không khí. Không ai nhận ra, vì không khí ngột ngạt không có màu và gần như không có mùi.
>
> Và khi Minh đi ngủ, hoặc ra ngoài ăn vặt mà quên tắt, chiếc điều hòa vẫn chạy suốt đêm trong căn phòng trống.

**`story_stakes`**

> Nếu không có gì thay đổi, Minh sẽ trải qua những tuần ôn thi quan trọng nhất trong trạng thái nửa tỉnh nửa mê, còn mẹ cậu thì tốn tiền làm mát một căn phòng trống mỗi đêm. Mùa hè cũng là lúc lưới điện Hà Nội chịu tải nặng nhất, nên điện lãng phí ảnh hưởng đến tất cả mọi người.

**`real_world_note`**

> Không khí ngoài trời chứa khoảng 420 phần triệu (ppm) khí cacbonic. Trong một phòng ngủ đóng kín có một người, mức này có thể vượt 1.000 ppm chỉ sau vài giờ. Nhiều hướng dẫn về tòa nhà đặt mục tiêu giữ dưới khoảng 1.000 ppm, và các nghiên cứu đã liên hệ mức cao hơn với tình trạng buồn ngủ và kém tập trung.

**Characters**

| `name` | `role` | `description` |
| ------ | ------ | ------------- |
| Minh | Học sinh 14 tuổi, đang ôn thi vào lớp 10 | Chăm chỉ, nhưng đến chín giờ tối mắt cậu cứ díp lại trên quyển sách toán. |
| Cô Lan | Mẹ của Minh | Làm việc cả ngày dài. Cô lo cho sức khỏe của Minh và cả hóa đơn tiền điện. |
| Bơ | Robot để bàn của Minh | Được lắp từ một bộ kit. Bơ biết nói, phát sáng và gửi tín hiệu điều khiển từ xa, nhưng chưa ai dạy nó điều gì hữu ích cả. |

**Devices**

| Device | `name` | `short_description` | `purpose` in this case |
| ------ | ------ | ------------------- | ---------------------- |
| `gas-sensor` | Cảm biến khí | Đo các loại khí trong không khí để biết không khí trong lành hay ngột ngạt. | Cho Bơ biết không khí trong phòng đang ngột ngạt đến mức nào. |
| `temp-humidity-sensor` | Cảm biến nhiệt độ và độ ẩm | Đo không khí nóng đến đâu và chứa bao nhiêu hơi nước. | Cho biết phòng có quá nóng hay quá ẩm để học tốt không. |
| `motion-sensor` | Cảm biến chuyển động | Nhận ra khi có vật ấm, như con người, di chuyển ở gần. | Nhận ra khi Minh ngồi ở bàn học và khi cậu đã rời đi. |
| `robot-controller` | Bộ điều khiển robot | Máy tính nhỏ của robot: đọc cảm biến và quyết định phải làm gì. | Bộ não của Bơ: đọc các cảm biến và quyết định phải làm gì. |
| `led-module` | Mô-đun LED | Những bóng đèn nhỏ có thể sáng nhiều màu khác nhau. | Sáng xanh, cam hoặc đỏ để Minh nhìn qua là biết chất lượng không khí. |
| `speaker` | Loa | Phát âm thanh và giúp robot nói được. | Bơ nói to khi đến lúc cần mở cửa sổ. |
| `ir-module` | Bộ phát hồng ngoại | Gửi tín hiệu ánh sáng vô hình, giống như điều khiển TV. | Sao chép điều khiển điều hòa để Bơ có thể tắt nó. |
