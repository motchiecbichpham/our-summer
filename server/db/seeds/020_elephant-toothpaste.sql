-- Experiment 3: elephant toothpaste (docs/experiments/003-elephant-toothpaste.md). The cover is drawn in docs/experiments/covers/elephant-toothpaste.svg.
insert into material (slug, name, kind, translations) values
  ('hydrogen-peroxide', 'Hydrogen peroxide 3%', 'ingredient', $json${"fr": {"name": "Eau oxygénée à 3 %"}, "vi": {"name": "Oxy già 3%"}}$json$::jsonb),
  ('dry-yeast', 'Dry yeast', 'ingredient', $json${"fr": {"name": "Levure sèche"}, "vi": {"name": "Men khô"}}$json$::jsonb),
  ('water', 'Water', 'ingredient', $json${"fr": {"name": "Eau"}, "vi": {"name": "Nước"}}$json$::jsonb),
  ('safety-goggles', 'Safety goggles', 'equipment', $json${"fr": {"name": "Lunettes de protection"}, "vi": {"name": "Kính bảo hộ"}}$json$::jsonb)
on conflict (slug) do update set name = excluded.name, translations = excluded.translations;

insert into experiment (
  slug, name, short_description, phenomenon, cover_image_alt,
  topic, age_group, difficulty, estimated_minutes, status, sort_order, needs_adult,
  translations, materials, steps, safety
) values (
  'elephant-toothpaste',
  'Elephant toothpaste',
  'Pour yeast into hydrogen peroxide and soap, and a huge warm column of foam shoots out of the bottle.',
  'A thick column of foam pushes out of the bottle, and the bottle feels warm. Hydrogen peroxide slowly breaks down into water and oxygen gas. The yeast is a catalyst: it makes this happen very fast. The dish soap traps the oxygen in foam. The reaction gives off heat, so the foam is warm.',
  'A tall column of coloured foam rising out of a plastic bottle on a tray',
  'gases', 'primary', 2, 20, 'published', 30, true,
  $json${
    "fr": {
      "name": "Dentifrice d'éléphant",
      "short_description": "Verse de la levure dans l'eau oxygénée et le savon : une énorme colonne de mousse tiède jaillit de la bouteille.",
      "phenomenon": "Une épaisse colonne de mousse sort de la bouteille, et la bouteille devient tiède. L'eau oxygénée se décompose lentement en eau et en oxygène. La levure est un catalyseur : elle rend cette réaction très rapide. Le liquide vaisselle retient l'oxygène dans la mousse. La réaction dégage de la chaleur, donc la mousse est tiède.",
      "cover_image_alt": "Une haute colonne de mousse colorée qui sort d'une bouteille en plastique sur un plateau"
    },
    "vi": {
      "name": "Kem đánh răng voi",
      "short_description": "Đổ men vào oxy già và xà phòng, một cột bọt ấm khổng lồ phun ra khỏi chai.",
      "phenomenon": "Một cột bọt dày trào ra khỏi chai, và chai ấm lên. Oxy già tự phân hủy rất chậm thành nước và khí oxy. Men là chất xúc tác: nó làm phản ứng này xảy ra rất nhanh. Nước rửa chén giữ khí oxy lại thành bọt. Phản ứng tỏa nhiệt nên bọt ấm.",
      "cover_image_alt": "Cột bọt màu cao trào ra từ chai nhựa đặt trên khay"
    }
  }$json$::jsonb,
  $json$[
    {"material": "safety-goggles", "amount": null},
    {"material": "tray", "amount": null},
    {"material": "bottle-or-cup", "amount": "1 plastic bottle (500 ml)", "translations": {"fr": {"amount": "1 bouteille en plastique (500 ml)"}, "vi": {"amount": "1 chai nhựa (500 ml)"}}},
    {"material": "hydrogen-peroxide", "amount": "½ cup (125 ml), 3% only", "translations": {"fr": {"amount": "½ verre (125 ml), à 3 % seulement"}, "vi": {"amount": "½ cốc (125 ml), chỉ loại 3%"}}},
    {"material": "dish-soap", "amount": "1 big squirt", "translations": {"fr": {"amount": "1 bonne giclée"}, "vi": {"amount": "1 lần bóp lớn"}}},
    {"material": "food-colouring", "amount": "A few drops", "translations": {"fr": {"amount": "Quelques gouttes"}, "vi": {"amount": "Vài giọt"}}},
    {"material": "dry-yeast", "amount": "1 tablespoon", "translations": {"fr": {"amount": "1 cuillère à soupe"}, "vi": {"amount": "1 thìa"}}},
    {"material": "water", "amount": "3 tablespoons, warm", "translations": {"fr": {"amount": "3 cuillères à soupe, tiède"}, "vi": {"amount": "3 thìa nước ấm"}}}
  ]$json$::jsonb,
  $json$[
    {"text": "Put on the safety goggles and stand the bottle on the tray.", "translations": {"fr": {"text": "Mets les lunettes de protection et pose la bouteille sur le plateau."}, "vi": {"text": "Đeo kính bảo hộ và đặt chai lên khay."}}},
    {"text": "With an adult, pour the hydrogen peroxide into the bottle. Add the dish soap and a few drops of food colouring.", "translations": {"fr": {"text": "Avec un adulte, verse l'eau oxygénée dans la bouteille. Ajoute le liquide vaisselle et quelques gouttes de colorant."}, "vi": {"text": "Cùng người lớn đổ oxy già vào chai. Thêm nước rửa chén và vài giọt phẩm màu."}}},
    {"text": "In a cup, mix the yeast with the warm water for about 30 seconds.", "translations": {"fr": {"text": "Dans un verre, mélange la levure avec l'eau tiède pendant environ 30 secondes."}, "vi": {"text": "Trong một cốc, khuấy men với nước ấm khoảng 30 giây."}}},
    {"text": "Pour the yeast mix into the bottle and step back.", "translations": {"fr": {"text": "Verse le mélange de levure dans la bouteille et recule."}, "vi": {"text": "Đổ nước men vào chai rồi lùi lại."}}}
  ]$json$::jsonb,
  $json$[
    {"text": "Use only 3% hydrogen peroxide from the pharmacy, and let an adult pour it.", "translations": {"fr": {"text": "Utilise seulement de l'eau oxygénée à 3 % de la pharmacie, et laisse un adulte la verser."}, "vi": {"text": "Chỉ dùng oxy già 3% mua ở hiệu thuốc, và để người lớn rót."}}},
    {"text": "Wear safety goggles: hydrogen peroxide stings the eyes. If it splashes, rinse with lots of water.", "translations": {"fr": {"text": "Porte des lunettes de protection : l'eau oxygénée pique les yeux. Si elle éclabousse, rince avec beaucoup d'eau."}, "vi": {"text": "Đeo kính bảo hộ: oxy già làm cay mắt. Nếu bị bắn vào, rửa thật nhiều nước."}}},
    {"text": "Don't touch the foam while it is still rising, and wash your hands afterwards.", "translations": {"fr": {"text": "Ne touche pas la mousse tant qu'elle monte, et lave-toi les mains après."}, "vi": {"text": "Không chạm vào bọt khi nó còn đang trào, và rửa tay sau khi làm."}}},
    {"text": "Don't drink or taste anything: it is not real toothpaste.", "translations": {"fr": {"text": "Ne bois et ne goûte rien : ce n'est pas du vrai dentifrice."}, "vi": {"text": "Không uống hay nếm gì cả: đây không phải kem đánh răng thật."}}}
  ]$json$::jsonb
)
on conflict (slug) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  phenomenon = excluded.phenomenon,
  cover_image_alt = excluded.cover_image_alt,
  topic = excluded.topic,
  age_group = excluded.age_group,
  difficulty = excluded.difficulty,
  estimated_minutes = excluded.estimated_minutes,
  sort_order = excluded.sort_order,
  needs_adult = excluded.needs_adult,
  translations = excluded.translations,
  materials = excluded.materials,
  steps = excluded.steps,
  safety = excluded.safety,
  status = excluded.status;

insert into experiment_image (experiment_id, key, content_type, data)
select e.id, 'cover', 'image/svg+xml', decode(replace($b64$
PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjgwIDcyMCIgd2lkdGg9IjEyODAiIGhlaWdodD0iNzIwIj48
ZGVmcz48cGF0dGVybiBpZD0iZG90cyIgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48Y2lyY2xlIGN4PSIx
NiIgY3k9IjE2IiByPSIxLjYiIGZpbGw9IiNkZGQzYzUiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMjgwIiBoZWlnaHQ9IjcyMCIgZmlsbD0i
I2Y3ZWZlNCIvPjxyZWN0IHdpZHRoPSIxMjgwIiBoZWlnaHQ9IjcyMCIgZmlsbD0idXJsKCNkb3RzKSIvPgo8ZWxsaXBzZSBjeD0iNjQwIiBjeT0iNjQwIiBy
eD0iMzgwIiByeT0iMzAiIGZpbGw9IiMxZDFiMTgiIGZpbGwtb3BhY2l0eT0iMC4wOCIvPgo8ZWxsaXBzZSBjeD0iNjQwIiBjeT0iNjA2IiByeD0iMzMwIiBy
eT0iNDQiIGZpbGw9IiNkNmNjYmQiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbGlu
ZWNhcD0icm91bmQiLz4KPGVsbGlwc2UgY3g9IjY0MCIgY3k9IjU5NiIgcng9IjMzMCIgcnk9IjQ0IiBmaWxsPSIjZWNlM2Q2IiBzdHJva2U9IiMxZDFiMTgi
IHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CjxlbGxpcHNlIGN4PSI2NDAiIGN5PSI1
OTYiIHJ4PSIyOTAiIHJ5PSIzNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjYzZiYmFjIiBzdHJva2Utd2lkdGg9IjMiLz4KPHBhdGggZD0iTTU5MCA1OTAgTDU5
MCA0MzAgUTU5MCA0MDAgNjEyIDM4NCBMNjEyIDM1MCBMNjY4IDM1MCBMNjY4IDM4NCBRNjkwIDQwMCA2OTAgNDMwIEw2OTAgNTkwIFoiIGZpbGw9IiNkNmU1
ZjYiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPHJl
Y3QgeD0iNTkwIiB5PSI0ODAiIHdpZHRoPSIxMDAiIGhlaWdodD0iNTYiIGZpbGw9IiNmNmU2YzkiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIz
IiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPHBhdGggZD0iTTYwNCA0NDAgTDYwNCA0NzAiIHN0cm9rZT0iI2Zm
ZmZmZiIgc3Ryb2tlLXdpZHRoPSI4IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPHBhdGggZD0iTTYxMiAzNjAgQzYwMCAzMDAgNTYwIDI2MCA1OTAgMjAw
IEM2MDAgMTUwIDU2MCAxMTAgNjAwIDgwIEM2MzAgNTAgNjgwIDYwIDY5MCA5NSBDNzIwIDEyMCA3MDAgMTcwIDY5MCAyMDAgQzcyMCAyNTAgNjkwIDMwMCA2
NjggMzYwIFoiIGZpbGw9IiNmN2YzZWEiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2Ut
bGluZWNhcD0icm91bmQiLz4KPHBhdGggZD0iTTYwNiAzMzAgQzY0MCAzMjAgNjUwIDMzMCA2NzYgMzIyIE01OTYgMjcwIEM2MzAgMjU1IDY2MCAyNjggNjkw
IDI1NSBNNTg4IDIwNSBDNjMwIDE5MCA2NjAgMjA1IDY5NiAxOTIgTTU5NiAxNDAgQzYzMCAxMjggNjYwIDE0MCA2OTQgMTI4IiBmaWxsPSJub25lIiBzdHJv
a2Utd2lkdGg9IjE2IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZT0iIzdmYzI3OCIvPgo8cGF0aCBkPSJNNjAwIDMwMCBDNjM1IDI5MCA2NTAgMzAw
IDY4MiAyOTAgTTU5MCAyMzcgQzYzMCAyMjIgNjYwIDIzNiA2OTQgMjI0IE01OTAgMTcyIEM2MzAgMTYwIDY2MCAxNzIgNjk2IDE2MCIgZmlsbD0ibm9uZSIg
c3Ryb2tlLXdpZHRoPSIxNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2U9IiNmMmI1M2MiLz4KPHBhdGggZD0iTTYxMiAzNjAgQzYwMCAzMDAgNTYw
IDI2MCA1OTAgMjAwIEM2MDAgMTUwIDU2MCAxMTAgNjAwIDgwIEM2MzAgNTAgNjgwIDYwIDY5MCA5NSBDNzIwIDEyMCA3MDAgMTcwIDY5MCAyMDAgQzcyMCAy
NTAgNjkwIDMwMCA2NjggMzYwIiBmaWxsPSJub25lIiBzdHJva2U9IiMxZDFiMTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIg
c3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CjxwYXRoIGQ9Ik02MDAgNTkwIEM1NjAgNTg2IDUyMCA1NjAgNTQwIDU0MCBDNTYwIDUyMCA1OTAgNTQwIDU5MCA1
NjAgTTY4MCA1OTAgQzcyMCA1OTAgNzcwIDU3MCA3NTAgNTQ1IEM3MzAgNTI1IDY5MiA1NDUgNjkwIDU2NSIgZmlsbD0iI2Y3ZjNlYSIgc3Ryb2tlPSIjMWQx
YjE4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgo8Y2lyY2xlIGN4PSI1NjAiIGN5
PSIxMTAiIHI9IjkiIGZpbGw9IiNmN2YzZWEiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJv
a2UtbGluZWNhcD0icm91bmQiLz48Y2lyY2xlIGN4PSI3MjUiIGN5PSI4MCIgcj0iNyIgZmlsbD0iI2Y3ZjNlYSIgc3Ryb2tlPSIjMWQxYjE4IiBzdHJva2Ut
d2lkdGg9IjMiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxjaXJjbGUgY3g9IjU0MCIgY3k9IjE4MCIgcj0iNiIg
ZmlsbD0iI2Y3ZjNlYSIgc3Ryb2tlPSIjMWQxYjE4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1saW5lY2FwPSJy
b3VuZCIvPjxjaXJjbGUgY3g9IjczOCIgY3k9IjE1MCIgcj0iMTAiIGZpbGw9IiNmN2YzZWEiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBz
dHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMzYwIDU2MCkiPgogIDxwYXRo
IGQ9Ik0tNzAgLTEwIFEtNzAgLTQwIC00MCAtNDAgTDQwIC00MCBRNzAgLTQwIDcwIC0xMCBMNzAgMTAgUTcwIDMwIDQ1IDMwIFEyMCAzMCAxMiAxMCBRMCAt
MiAtMTIgMTAgUS0yMCAzMCAtNDUgMzAgUS03MCAzMCAtNzAgMTAgWiIgZmlsbD0iI2Q2ZTVmNiIgZmlsbC1vcGFjaXR5PSIwLjg1IiBzdHJva2U9IiMxZDFi
MTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgPHBhdGggZD0iTS03MCAtMjAg
TC05NiAtMjYgTTcwIC0yMCBMOTYgLTI2IiBzdHJva2U9IiMxZDFiMTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tl
LWxpbmVjYXA9InJvdW5kIi8+CiAgPHBhdGggZD0iTS01MiAtMjYgTC0zMCAtMjYiIHN0cm9rZT0iI2ZmZmZmZiIgc3Ryb2tlLXdpZHRoPSI3IiBzdHJva2Ut
bGluZWNhcD0icm91bmQiLz4KPC9nPgo8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSg5MjAgNTQwKSI+CiAgPHBhdGggZD0iTS02MCAtNjAgTDYwIC02MCBMNTQg
NTAgTC01NCA1MCBaIiBmaWxsPSIjZjZlNmM5IiBzdHJva2U9IiMxZDFiMTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ry
b2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgPHBhdGggZD0iTS02MCAtNjAgTC01MCAtNzYgTDUwIC03NiBMNjAgLTYwIiBmaWxsPSIjZDlhNDQxIiBzdHJva2U9
IiMxZDFiMTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgPHJlY3QgeD0iLTQw
IiB5PSItMjYiIHdpZHRoPSI4MCIgaGVpZ2h0PSI0MCIgcng9IjYiIGZpbGw9IiNmYmY3ZjEiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBz
dHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KICA8Y2lyY2xlIGN4PSItMTYiIGN5PSItNiIgcj0iNSIgZmlsbD0iI2Q5
YTQ0MSIvPjxjaXJjbGUgY3g9IjQiIGN5PSItNCIgcj0iNCIgZmlsbD0iI2Q5YTQ0MSIvPjxjaXJjbGUgY3g9IjIwIiBjeT0iLTgiIHI9IjUiIGZpbGw9IiNk
OWE0NDEiLz4KPC9nPgo8L3N2Zz4K
$b64$, E'\n', ''), 'base64')
from experiment e where e.slug = 'elephant-toothpaste'
on conflict (experiment_id, key) do update set
  content_type = excluded.content_type,
  data = excluded.data
where experiment_image.data is distinct from excluded.data;
