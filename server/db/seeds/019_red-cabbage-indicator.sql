-- Experiment 2: red cabbage pH indicator (docs/experiments/002-red-cabbage-indicator.md). The cover is drawn in docs/experiments/covers/red-cabbage-indicator.svg.
insert into material (slug, name, kind, translations) values
  ('red-cabbage-juice', 'Red cabbage juice', 'ingredient', $json${"fr": {"name": "Jus de chou rouge"}, "vi": {"name": "Nước bắp cải tím"}}$json$::jsonb),
  ('lemon-juice', 'Lemon juice', 'ingredient', $json${"fr": {"name": "Jus de citron"}, "vi": {"name": "Nước cốt chanh"}}$json$::jsonb),
  ('water', 'Water', 'ingredient', $json${"fr": {"name": "Eau"}, "vi": {"name": "Nước"}}$json$::jsonb)
on conflict (slug) do update set name = excluded.name, translations = excluded.translations;

insert into experiment (
  slug, name, short_description, phenomenon, cover_image_alt,
  topic, age_group, difficulty, estimated_minutes, status, sort_order, needs_adult,
  translations, materials, steps, safety
) values (
  'red-cabbage-indicator',
  'Red cabbage colour change',
  'Purple red cabbage juice turns pink, blue or green: find out which kitchen liquids are acids and which are bases.',
  'The purple juice changes colour in each cup. Red cabbage contains a pigment (anthocyanin) that changes colour with pH. In an acid like vinegar or lemon juice it turns pink or red; in plain water it stays purple; in a base like baking soda it turns blue or green.',
  'A row of clear cups of cabbage juice, from pink to purple to green',
  'colour_change', 'primary', 1, 20, 'published', 20, true,
  $json${
    "fr": {
      "name": "Le chou rouge change de couleur",
      "short_description": "Le jus violet de chou rouge devient rose, bleu ou vert : découvre quels liquides de la cuisine sont des acides et lesquels sont des bases.",
      "phenomenon": "Le jus violet change de couleur dans chaque verre. Le chou rouge contient un pigment (l'anthocyane) qui change de couleur selon le pH. Dans un acide comme le vinaigre ou le jus de citron, il devient rose ou rouge ; dans l'eau, il reste violet ; dans une base comme le bicarbonate, il devient bleu ou vert.",
      "cover_image_alt": "Une rangée de verres de jus de chou, du rose au violet puis au vert"
    },
    "vi": {
      "name": "Bắp cải tím đổi màu",
      "short_description": "Nước bắp cải tím chuyển sang hồng, xanh dương hay xanh lá: cùng tìm xem chất lỏng nào trong bếp là axit, chất nào là bazơ.",
      "phenomenon": "Nước tím đổi màu ở mỗi cốc. Bắp cải tím có sắc tố anthocyanin đổi màu theo độ pH. Gặp axit như giấm hay nước chanh, nó chuyển hồng hoặc đỏ; trong nước lọc, nó vẫn tím; gặp bazơ như baking soda, nó chuyển xanh dương hoặc xanh lá.",
      "cover_image_alt": "Một hàng cốc nước bắp cải chuyển từ hồng sang tím rồi xanh lá"
    }
  }$json$::jsonb,
  $json$[
    {"material": "red-cabbage-juice", "amount": "1 cup (from ¼ cabbage soaked in hot water)", "translations": {"fr": {"amount": "1 verre (¼ de chou trempé dans l'eau chaude)"}, "vi": {"amount": "1 cốc (¼ bắp cải ngâm nước nóng)"}}},
    {"material": "bottle-or-cup", "amount": "4 clear cups", "translations": {"fr": {"amount": "4 verres transparents"}, "vi": {"amount": "4 cốc trong"}}},
    {"material": "water", "amount": "2 tablespoons", "translations": {"fr": {"amount": "2 cuillères à soupe"}, "vi": {"amount": "2 thìa"}}},
    {"material": "vinegar", "amount": "2 tablespoons", "translations": {"fr": {"amount": "2 cuillères à soupe"}, "vi": {"amount": "2 thìa"}}},
    {"material": "lemon-juice", "amount": "2 tablespoons", "translations": {"fr": {"amount": "2 cuillères à soupe"}, "vi": {"amount": "2 thìa"}}},
    {"material": "baking-soda", "amount": "1 teaspoon", "translations": {"fr": {"amount": "1 cuillère à café"}, "vi": {"amount": "1 thìa cà phê"}}}
  ]$json$::jsonb,
  $json$[
    {"text": "With an adult, chop a quarter of a red cabbage, soak it in hot water for 10 minutes, then strain out the purple juice.", "translations": {"fr": {"text": "Avec un adulte, coupe un quart de chou rouge, laisse-le tremper 10 minutes dans l'eau chaude, puis filtre le jus violet."}, "vi": {"text": "Cùng người lớn thái nhỏ ¼ bắp cải tím, ngâm nước nóng 10 phút rồi lọc lấy nước màu tím."}}},
    {"text": "Pour a little cabbage juice into each of the 4 cups.", "translations": {"fr": {"text": "Verse un peu de jus de chou dans chacun des 4 verres."}, "vi": {"text": "Rót một ít nước bắp cải vào mỗi cốc trong 4 cốc."}}},
    {"text": "Add water to the first cup, vinegar to the second, lemon juice to the third and baking soda to the fourth.", "translations": {"fr": {"text": "Ajoute de l'eau dans le premier verre, du vinaigre dans le deuxième, du jus de citron dans le troisième et du bicarbonate dans le quatrième."}, "vi": {"text": "Thêm nước lọc vào cốc thứ nhất, giấm vào cốc thứ hai, nước chanh vào cốc thứ ba và baking soda vào cốc thứ tư."}}},
    {"text": "Stir and compare the colours: pink means acid, purple means neutral, blue or green means base.", "translations": {"fr": {"text": "Remue et compare les couleurs : rose veut dire acide, violet neutre, bleu ou vert base."}, "vi": {"text": "Khuấy đều và so sánh màu: hồng là axit, tím là trung tính, xanh dương hoặc xanh lá là bazơ."}}}
  ]$json$::jsonb,
  $json$[
    {"text": "Only an adult handles the hot water and the knife.", "translations": {"fr": {"text": "Seul un adulte manipule l'eau chaude et le couteau."}, "vi": {"text": "Chỉ người lớn được dùng nước nóng và dao."}}},
    {"text": "Keep vinegar and lemon juice away from your eyes. If they splash, rinse with water.", "translations": {"fr": {"text": "Garde le vinaigre et le jus de citron loin de tes yeux. S'ils éclaboussent, rince à l'eau."}, "vi": {"text": "Giữ giấm và nước chanh xa mắt. Nếu bị bắn vào, rửa ngay bằng nước."}}},
    {"text": "Don't drink the mixtures.", "translations": {"fr": {"text": "Ne bois pas les mélanges."}, "vi": {"text": "Không uống các hỗn hợp."}}},
    {"text": "Cabbage juice stains: wear old clothes.", "translations": {"fr": {"text": "Le jus de chou tache : mets de vieux vêtements."}, "vi": {"text": "Nước bắp cải dễ làm bẩn: mặc quần áo cũ."}}}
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
I2Y3ZWZlNCIvPjxyZWN0IHdpZHRoPSIxMjgwIiBoZWlnaHQ9IjcyMCIgZmlsbD0idXJsKCNkb3RzKSIvPgo8ZWxsaXBzZSBjeD0iNzAwIiBjeT0iNjAwIiBy
eD0iNDQwIiByeT0iMzQiIGZpbGw9IiMxZDFiMTgiIGZpbGwtb3BhY2l0eT0iMC4wOCIvPgo8cmVjdCB4PSIzMDAiIHk9IjU3NCIgd2lkdGg9IjgwMCIgaGVp
Z2h0PSIyMiIgcng9IjExIiBmaWxsPSIjZTZkZGQwIiBzdHJva2U9IiMxZDFiMTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIg
c3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQwMCAwKSI+CiAgPHBhdGggZD0iTS03MCAzNjAgTC01OCA1NjAgUS01
NiA1NzggLTM4IDU3OCBMMzggNTc4IFE1NiA1NzggNTggNTYwIEw3MCAzNjAgWiIgZmlsbD0iI2ZiZjdmMSIgZmlsbC1vcGFjaXR5PSIwLjciIHN0cm9rZT0i
IzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KICA8cGF0aCBkPSJNLTY0
IDQyMCBMLTU4IDU2MCBRLTU2IDU3MiAtMzggNTcyIEwzOCA1NzIgUTU2IDU3MiA1OCA1NjAgTDY0IDQyMCBaIiBmaWxsPSIjZTI1NTNhIi8+CiAgPGVsbGlw
c2UgY3g9IjAiIGN5PSI0MjAiIHJ4PSI2NCIgcnk9IjEyIiBmaWxsPSIjZjA4YTcyIiBzdHJva2U9IiMxZDFiMTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tl
LWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgPHBhdGggZD0iTS02NCA0MjAgTC01OCA1NjAgUS01NiA1NzggLTM4IDU3OCBM
MzggNTc4IFE1NiA1NzggNTggNTYwIEw2NCA0MjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpv
aW49InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KICA8ZWxsaXBzZSBjeD0iMCIgY3k9IjM2MCIgcng9IjcwIiByeT0iMTQiIGZpbGw9Im5vbmUi
IHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KICA8cGF0
aCBkPSJNLTQ0IDQ1MCBMLTQwIDU0MCIgc3Ryb2tlPSIjZmZmZmZmIiBzdHJva2Utb3BhY2l0eT0iMC42IiBzdHJva2Utd2lkdGg9IjgiIHN0cm9rZS1saW5l
Y2FwPSJyb3VuZCIvPgogIDwvZz4KPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNjAwIDApIj4KICA8cGF0aCBkPSJNLTcwIDM2MCBMLTU4IDU2MCBRLTU2IDU3
OCAtMzggNTc4IEwzOCA1NzggUTU2IDU3OCA1OCA1NjAgTDcwIDM2MCBaIiBmaWxsPSIjZmJmN2YxIiBmaWxsLW9wYWNpdHk9IjAuNyIgc3Ryb2tlPSIjMWQx
YjE4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgogIDxwYXRoIGQ9Ik0tNjQgNDIw
IEwtNTggNTYwIFEtNTYgNTcyIC0zOCA1NzIgTDM4IDU3MiBRNTYgNTcyIDU4IDU2MCBMNjQgNDIwIFoiIGZpbGw9IiNlNzdmYTYiLz4KICA8ZWxsaXBzZSBj
eD0iMCIgY3k9IjQyMCIgcng9IjY0IiByeT0iMTIiIGZpbGw9IiNmMmIzY2IiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGlu
ZWpvaW49InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KICA8cGF0aCBkPSJNLTY0IDQyMCBMLTU4IDU2MCBRLTU2IDU3OCAtMzggNTc4IEwzOCA1
NzggUTU2IDU3OCA1OCA1NjAgTDY0IDQyMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMWQxYjE4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lam9pbj0i
cm91bmQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgogIDxlbGxpcHNlIGN4PSIwIiBjeT0iMzYwIiByeD0iNzAiIHJ5PSIxNCIgZmlsbD0ibm9uZSIgc3Ry
b2tlPSIjMWQxYjE4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgogIDxwYXRoIGQ9
Ik0tNDQgNDUwIEwtNDAgNTQwIiBzdHJva2U9IiNmZmZmZmYiIHN0cm9rZS1vcGFjaXR5PSIwLjYiIHN0cm9rZS13aWR0aD0iOCIgc3Ryb2tlLWxpbmVjYXA9
InJvdW5kIi8+CiAgPC9nPgo8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSg4MDAgMCkiPgogIDxwYXRoIGQ9Ik0tNzAgMzYwIEwtNTggNTYwIFEtNTYgNTc4IC0z
OCA1NzggTDM4IDU3OCBRNTYgNTc4IDU4IDU2MCBMNzAgMzYwIFoiIGZpbGw9IiNmYmY3ZjEiIGZpbGwtb3BhY2l0eT0iMC43IiBzdHJva2U9IiMxZDFiMTgi
IHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgPHBhdGggZD0iTS02NCA0MjAgTC01
OCA1NjAgUS01NiA1NzIgLTM4IDU3MiBMMzggNTcyIFE1NiA1NzIgNTggNTYwIEw2NCA0MjAgWiIgZmlsbD0iIzdiNGY5ZSIvPgogIDxlbGxpcHNlIGN4PSIw
IiBjeT0iNDIwIiByeD0iNjQiIHJ5PSIxMiIgZmlsbD0iI2E1ODVjMiIgc3Ryb2tlPSIjMWQxYjE4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lam9p
bj0icm91bmQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgogIDxwYXRoIGQ9Ik0tNjQgNDIwIEwtNTggNTYwIFEtNTYgNTc4IC0zOCA1NzggTDM4IDU3OCBR
NTYgNTc4IDU4IDU2MCBMNjQgNDIwIiBmaWxsPSJub25lIiBzdHJva2U9IiMxZDFiMTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3Vu
ZCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgPGVsbGlwc2UgY3g9IjAiIGN5PSIzNjAiIHJ4PSI3MCIgcnk9IjE0IiBmaWxsPSJub25lIiBzdHJva2U9
IiMxZDFiMTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgPHBhdGggZD0iTS00
NCA0NTAgTC00MCA1NDAiIHN0cm9rZT0iI2ZmZmZmZiIgc3Ryb2tlLW9wYWNpdHk9IjAuNiIgc3Ryb2tlLXdpZHRoPSI4IiBzdHJva2UtbGluZWNhcD0icm91
bmQiLz4KICA8L2c+CjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDEwMDAgMCkiPgogIDxwYXRoIGQ9Ik0tNzAgMzYwIEwtNTggNTYwIFEtNTYgNTc4IC0zOCA1
NzggTDM4IDU3OCBRNTYgNTc4IDU4IDU2MCBMNzAgMzYwIFoiIGZpbGw9IiNmYmY3ZjEiIGZpbGwtb3BhY2l0eT0iMC43IiBzdHJva2U9IiMxZDFiMTgiIHN0
cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgPHBhdGggZD0iTS02NCA0MjAgTC01OCA1
NjAgUS01NiA1NzIgLTM4IDU3MiBMMzggNTcyIFE1NiA1NzIgNTggNTYwIEw2NCA0MjAgWiIgZmlsbD0iIzVmYWU2YSIvPgogIDxlbGxpcHNlIGN4PSIwIiBj
eT0iNDIwIiByeD0iNjQiIHJ5PSIxMiIgZmlsbD0iIzhmZDA5NiIgc3Ryb2tlPSIjMWQxYjE4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lam9pbj0i
cm91bmQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgogIDxwYXRoIGQ9Ik0tNjQgNDIwIEwtNTggNTYwIFEtNTYgNTc4IC0zOCA1NzggTDM4IDU3OCBRNTYg
NTc4IDU4IDU2MCBMNjQgNDIwIiBmaWxsPSJub25lIiBzdHJva2U9IiMxZDFiMTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIg
c3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgPGVsbGlwc2UgY3g9IjAiIGN5PSIzNjAiIHJ4PSI3MCIgcnk9IjE0IiBmaWxsPSJub25lIiBzdHJva2U9IiMx
ZDFiMTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgPHBhdGggZD0iTS00NCA0
NTAgTC00MCA1NDAiIHN0cm9rZT0iI2ZmZmZmZiIgc3Ryb2tlLW9wYWNpdHk9IjAuNiIgc3Ryb2tlLXdpZHRoPSI4IiBzdHJva2UtbGluZWNhcD0icm91bmQi
Lz4KICA8L2c+CjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDE5MCA1MDApIj4KICA8cGF0aCBkPSJNLTExMCA3MCBBMTEwIDExMCAwIDAgMSAxMTAgNzAgWiIg
ZmlsbD0iIzdiNGY5ZSIgc3Ryb2tlPSIjMWQxYjE4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1saW5lY2FwPSJy
b3VuZCIvPgogIDxwYXRoIGQ9Ik0tOTIgNzAgQTkyIDkyIDAgMCAxIDkyIDcwIFoiIGZpbGw9IiNjOWIzZTAiIHN0cm9rZT0ibm9uZSIvPgogIDxwYXRoIGQ9
Ik0wIDcwIEMtMTAgMzAgLTQwIDAgLTcwIDQwIE0wIDcwIEMxMCAyMCA1MCAtMTAgNzUgNDAgTTAgNzAgQzAgMjAgLTIwIC00MCAxMCAtNjAgTS00MCA3MCBD
LTYwIDQwIC04MCA1MCAtODUgNjUgTTQwIDcwIEM1NSAzMCA4MCA0MCA4OCA2MiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjN2I0ZjllIiBzdHJva2Utd2lkdGg9
IjciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgogIDxwYXRoIGQ9Ik0tMTEwIDcwIEExMTAgMTEwIDAgMCAxIDExMCA3MCBaIiBmaWxsPSJub25lIiBzdHJv
a2U9IiMxZDFiMTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgPHJlY3QgeD0i
LTI0IiB5PSI2MiIgd2lkdGg9IjQ4IiBoZWlnaHQ9IjE2IiByeD0iNiIgZmlsbD0iI2U4ZWZkOSIgc3Ryb2tlPSIjMWQxYjE4IiBzdHJva2Utd2lkdGg9IjMi
IHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgo8L2c+CjxnIGZvbnQtZmFtaWx5PSJ1aS1tb25vc3BhY2UsIE1lbmxv
LCBtb25vc3BhY2UiIGZvbnQtc2l6ZT0iMjYiIGZvbnQtd2VpZ2h0PSI3MDAiIGZpbGw9IiMzNDMwMmIiIHRleHQtYW5jaG9yPSJtaWRkbGUiPgogIDx0ZXh0
IHg9IjQwMCIgeT0iNjQwIj5wSCAyPC90ZXh0Pjx0ZXh0IHg9IjYwMCIgeT0iNjQwIj5wSCAzPC90ZXh0Pjx0ZXh0IHg9IjgwMCIgeT0iNjQwIj5wSCA3PC90
ZXh0Pjx0ZXh0IHg9IjEwMDAiIHk9IjY0MCI+cEggODwvdGV4dD4KPC9nPgo8Y2lyY2xlIGN4PSI2MDAiIGN5PSIzMDAiIHI9IjgiIGZpbGw9IiNmMmIzY2Ii
IHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48Y2lyY2xl
IGN4PSI1NjAiIGN5PSIyNTAiIHI9IjUiIGZpbGw9IiNmMmIzY2IiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49
InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPGNpcmNsZSBjeD0iMTAwMCIgY3k9IjI5MCIgcj0iOCIgZmlsbD0iIzhmZDA5NiIgc3Ryb2tlPSIj
MWQxYjE4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxjaXJjbGUgY3g9IjEwNDAi
IGN5PSIyNDUiIHI9IjUiIGZpbGw9IiM4ZmQwOTYiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBz
dHJva2UtbGluZWNhcD0icm91bmQiLz4KPC9zdmc+Cg==
$b64$, E'\n', ''), 'base64')
from experiment e where e.slug = 'red-cabbage-indicator'
on conflict (experiment_id, key) do update set
  content_type = excluded.content_type,
  data = excluded.data
where experiment_image.data is distinct from excluded.data;
