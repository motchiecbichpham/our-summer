-- Experiment 4: rainbow milk (docs/experiments/004-rainbow-milk.md). The cover is drawn in docs/experiments/covers/rainbow-milk.svg.
insert into material (slug, name, kind, translations) values
  ('whole-milk', 'Whole milk', 'ingredient', $json${"fr": {"name": "Lait entier"}, "vi": {"name": "Sữa tươi nguyên kem"}}$json$::jsonb),
  ('shallow-plate', 'Shallow plate', 'equipment', $json${"fr": {"name": "Assiette creuse"}, "vi": {"name": "Đĩa nông"}}$json$::jsonb),
  ('cotton-swab', 'Cotton swab', 'equipment', $json${"fr": {"name": "Coton-tige"}, "vi": {"name": "Tăm bông"}}$json$::jsonb)
on conflict (slug) do update set name = excluded.name, translations = excluded.translations;

insert into experiment (
  slug, name, short_description, phenomenon, cover_image_alt,
  topic, age_group, difficulty, estimated_minutes, status, sort_order, needs_adult,
  translations, materials, steps, safety
) values (
  'rainbow-milk',
  'Rainbow milk',
  'Drop food colouring on milk, touch it with a soapy cotton swab, and watch the colours swirl away.',
  'The colours rush away from the swab and keep swirling. The surface of milk is pulled tight like a thin skin (surface tension). Soap breaks that skin where it touches, so the surface pulls away and carries the colours with it. The soap also grabs the fat in the milk, which keeps the colours moving.',
  'Swirls of red, yellow, green and blue food colouring on a plate of milk',
  'mixtures', 'primary', 1, 10, 'published', 40, false,
  $json${
    "fr": {
      "name": "Lait arc-en-ciel",
      "short_description": "Dépose du colorant sur du lait, touche-le avec un coton-tige savonneux et regarde les couleurs tourbillonner.",
      "phenomenon": "Les couleurs s'écartent du coton-tige et continuent de tourbillonner. La surface du lait est tendue comme une fine peau (la tension superficielle). Le savon casse cette peau là où il la touche : la surface s'écarte et emporte les couleurs. Le savon attrape aussi la matière grasse du lait, ce qui fait bouger les couleurs encore longtemps.",
      "cover_image_alt": "Des tourbillons de colorant rouge, jaune, vert et bleu sur une assiette de lait"
    },
    "vi": {
      "name": "Sữa cầu vồng",
      "short_description": "Nhỏ phẩm màu lên sữa, chấm tăm bông có xà phòng vào và xem các màu xoáy tung ra.",
      "phenomenon": "Các màu chạy ra xa tăm bông và tiếp tục xoáy. Mặt sữa căng như một lớp da mỏng (sức căng bề mặt). Xà phòng phá vỡ lớp da đó ở chỗ nó chạm vào, nên mặt sữa kéo ra xa và mang màu theo. Xà phòng còn bám vào chất béo trong sữa, làm các màu chuyển động mãi.",
      "cover_image_alt": "Những vòng xoáy phẩm màu đỏ, vàng, xanh lá và xanh dương trên đĩa sữa"
    }
  }$json$::jsonb,
  $json$[
    {"material": "shallow-plate", "amount": null},
    {"material": "whole-milk", "amount": "Enough to cover the plate", "translations": {"fr": {"amount": "De quoi couvrir le fond de l'assiette"}, "vi": {"amount": "Đủ phủ kín đáy đĩa"}}},
    {"material": "food-colouring", "amount": "A few drops of 3–4 colours", "translations": {"fr": {"amount": "Quelques gouttes de 3 ou 4 couleurs"}, "vi": {"amount": "Vài giọt của 3–4 màu"}}},
    {"material": "dish-soap", "amount": "1 drop", "translations": {"fr": {"amount": "1 goutte"}, "vi": {"amount": "1 giọt"}}},
    {"material": "cotton-swab", "amount": null}
  ]$json$::jsonb,
  $json$[
    {"text": "Pour the milk into the plate until it covers the bottom, and let it settle.", "translations": {"fr": {"text": "Verse le lait dans l'assiette jusqu'à couvrir le fond, et laisse-le se calmer."}, "vi": {"text": "Rót sữa vào đĩa cho phủ kín đáy rồi để yên cho mặt sữa phẳng lại."}}},
    {"text": "Drop a few drops of each colour near the middle of the milk.", "translations": {"fr": {"text": "Dépose quelques gouttes de chaque couleur près du centre du lait."}, "vi": {"text": "Nhỏ vài giọt mỗi màu gần giữa mặt sữa."}}},
    {"text": "Dip the end of the cotton swab in the dish soap.", "translations": {"fr": {"text": "Trempe le bout du coton-tige dans le liquide vaisselle."}, "vi": {"text": "Nhúng đầu tăm bông vào nước rửa chén."}}},
    {"text": "Touch the middle of the milk with the soapy end and hold it still. Watch the colours move.", "translations": {"fr": {"text": "Touche le centre du lait avec le bout savonneux et ne bouge plus. Regarde les couleurs bouger."}, "vi": {"text": "Chạm đầu tăm có xà phòng vào giữa mặt sữa và giữ yên. Quan sát các màu chuyển động."}}}
  ]$json$::jsonb,
  $json$[
    {"text": "Don't drink the milk once it has soap and colouring in it.", "translations": {"fr": {"text": "Ne bois pas le lait une fois qu'il contient du savon et du colorant."}, "vi": {"text": "Không uống sữa sau khi đã có xà phòng và phẩm màu."}}},
    {"text": "Food colouring can stain: wear old clothes and work on a table you can wipe.", "translations": {"fr": {"text": "Le colorant peut tacher : mets de vieux vêtements et travaille sur une table facile à essuyer."}, "vi": {"text": "Phẩm màu có thể làm bẩn: mặc quần áo cũ và làm trên bàn dễ lau."}}},
    {"text": "Keep the soap away from your eyes. If it gets in, rinse with water.", "translations": {"fr": {"text": "Garde le savon loin de tes yeux. S'il y entre, rince à l'eau."}, "vi": {"text": "Giữ xà phòng xa mắt. Nếu bị dính vào, rửa ngay bằng nước."}}}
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
I2Y3ZWZlNCIvPjxyZWN0IHdpZHRoPSIxMjgwIiBoZWlnaHQ9IjcyMCIgZmlsbD0idXJsKCNkb3RzKSIvPgo8ZWxsaXBzZSBjeD0iNjIwIiBjeT0iNDQwIiBy
eD0iNDQwIiByeT0iMjAwIiBmaWxsPSIjMWQxYjE4IiBmaWxsLW9wYWNpdHk9IjAuMDgiLz4KPGVsbGlwc2UgY3g9IjYyMCIgY3k9IjQyMCIgcng9IjQyMCIg
cnk9IjE5MCIgZmlsbD0iI2U2ZGRkMCIgc3Ryb2tlPSIjMWQxYjE4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1s
aW5lY2FwPSJyb3VuZCIvPgo8ZWxsaXBzZSBjeD0iNjIwIiBjeT0iNDEwIiByeD0iNDIwIiByeT0iMTkwIiBmaWxsPSIjZmJmN2YxIiBzdHJva2U9IiMxZDFi
MTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CjxlbGxpcHNlIGN4PSI2MjAiIGN5
PSI0MTAiIHJ4PSIzNDAiIHJ5PSIxNTAiIGZpbGw9IiNmZmZkZjgiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49
InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPGcgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2Utd2lkdGg9IjI2Ij4K
ICA8cGF0aCBkPSJNNjIwIDQxMCBDNzAwIDM2MCA4MjAgMzcwIDg2MCA0MjAgQzg5MCA0NzAgODAwIDUxMCA3NDAgNDkwIiBzdHJva2U9IiNlMjU1M2EiLz4K
ICA8cGF0aCBkPSJNNjIwIDQxMCBDNTYwIDM0MCA0MzAgMzQwIDM5MCAzOTAgQzM2MCA0NDAgNDMwIDQ4MCA1MDAgNDYwIiBzdHJva2U9IiM2ZjhmYjMiLz4K
ICA8cGF0aCBkPSJNNjIwIDQxMCBDNjkwIDQ2MCA2OTAgNTMwIDYyMCA1NDAgQzU2MCA1NDggNTIwIDUxMCA1NDAgNDgwIiBzdHJva2U9IiM3ZmMyNzgiLz4K
ICA8cGF0aCBkPSJNNjIwIDQxMCBDNjMwIDM0MCA3MDAgMjkwIDc3MCAzMDAgQzgzMCAzMTAgODQwIDM1MCA4MTAgMzYwIiBzdHJva2U9IiNmMmI1M2MiLz4K
ICA8cGF0aCBkPSJNNjIwIDQxMCBDNTYwIDQ3MCA0NTAgNTAwIDQwMCA0NzAiIHN0cm9rZT0iI2YyYjUzYyIgc3Ryb2tlLXdpZHRoPSIxOCIvPgogIDxwYXRo
IGQ9Ik02MjAgNDEwIEM1ODAgMzYwIDYyMCAzMDAgNTYwIDI5MCIgc3Ryb2tlPSIjZTI1NTNhIiBzdHJva2Utd2lkdGg9IjE2Ii8+CjwvZz4KPGNpcmNsZSBj
eD0iOTAwIiBjeT0iMzUwIiByPSIxMiIgZmlsbD0iIzZmOGZiMyIgc3Ryb2tlPSIjMWQxYjE4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lam9pbj0i
cm91bmQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxjaXJjbGUgY3g9IjM1MCIgY3k9IjQ0MCIgcj0iMTAiIGZpbGw9IiNlMjU1M2EiIHN0cm9rZT0iIzFk
MWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48Y2lyY2xlIGN4PSI3MDAiIGN5
PSI1NjAiIHI9IjkiIGZpbGw9IiM2ZjhmYjMiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJv
a2UtbGluZWNhcD0icm91bmQiLz48Y2lyY2xlIGN4PSI0NzAiIGN5PSIzMjAiIHI9IjgiIGZpbGw9IiM3ZmMyNzgiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tl
LXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPGVsbGlwc2UgY3g9IjYyMCIgY3k9IjQxMCIgcng9
IjM0MCIgcnk9IjE1MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMWQxYjE4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9r
ZS1saW5lY2FwPSJyb3VuZCIvPgo8ZyB0cmFuc2Zvcm09InJvdGF0ZSgtMzIgNjIwIDQwNSkiPgogIDxyZWN0IHg9IjYxMCIgeT0iMTIwIiB3aWR0aD0iMjAi
IGhlaWdodD0iMjcwIiByeD0iMTAiIGZpbGw9IiNmYmY3ZjEiIHN0cm9rZT0iIzFkMWIxOCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWpvaW49InJv
dW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KICA8ZWxsaXBzZSBjeD0iNjIwIiBjeT0iMTEyIiByeD0iMjAiIHJ5PSIzMCIgZmlsbD0iI2ZmZmZmZiIg
c3Ryb2tlPSIjMWQxYjE4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgogIDxlbGxp
cHNlIGN4PSI2MjAiIGN5PSIzOTAiIHJ4PSIyMCIgcnk9IjMwIiBmaWxsPSIjZjZlNmM5IiBzdHJva2U9IiMxZDFiMTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ry
b2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CjwvZz4KPGNpcmNsZSBjeD0iNjIwIiBjeT0iNDEwIiByPSI0MCIgZmlsbD0i
bm9uZSIgc3Ryb2tlPSIjYzZiYmFjIiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1kYXNoYXJyYXk9IjYgMTAiLz4KPC9zdmc+Cg==
$b64$, E'\n', ''), 'base64')
from experiment e where e.slug = 'rainbow-milk'
on conflict (experiment_id, key) do update set
  content_type = excluded.content_type,
  data = excluded.data
where experiment_image.data is distinct from excluded.data;
