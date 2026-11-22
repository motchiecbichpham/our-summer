insert into material (slug, name, kind, translations) values
  ('bottle-or-cup', 'Bottle or cup', 'equipment', $json${"fr": {"name": "Bouteille ou verre"}, "vi": {"name": "Chai/cốc"}}$json$::jsonb),
  ('baking-soda', 'Baking soda', 'ingredient', $json${"fr": {"name": "Bicarbonate de soude"}, "vi": {"name": "Baking soda"}}$json$::jsonb),
  ('food-colouring', 'Food colouring', 'ingredient', $json${"fr": {"name": "Colorant alimentaire"}, "vi": {"name": "Phẩm màu thực phẩm"}}$json$::jsonb),
  ('dish-soap', 'Dish soap', 'ingredient', $json${"fr": {"name": "Liquide vaisselle"}, "vi": {"name": "Nước rửa chén"}}$json$::jsonb),
  ('vinegar', 'Vinegar', 'ingredient', $json${"fr": {"name": "Vinaigre"}, "vi": {"name": "Giấm"}}$json$::jsonb)
on conflict (slug) do update set translations = excluded.translations;

insert into experiment (
  slug, name, short_description, phenomenon, cover_image_alt,
  topic, age_group, difficulty, estimated_minutes, status, sort_order,
  translations, materials, steps
) values (
  'mini-volcano',
  'Mini volcano',
  'Mix baking soda and vinegar in a bottle and watch coloured foam "lava" pour out.',
  'The foam "lava" rises and pours out. The vinegar reacts with the baking soda and makes carbon dioxide (CO2) gas, which forms bubbles. The dish soap traps the gas in lots of foam, so it rises and overflows like a volcano.',
  'A bottle overflowing with coloured foam on a tray',
  'acid_base', 'primary', 1, 15, 'published', 10,
  $json${
    "fr": {
      "name": "Mini volcan",
      "short_description": "Mélange du bicarbonate et du vinaigre dans une bouteille et regarde la « lave » de mousse colorée déborder.",
      "phenomenon": "La « lave » de mousse monte et déborde. Le vinaigre réagit avec le bicarbonate et produit du dioxyde de carbone (CO2), un gaz qui forme des bulles. Le liquide vaisselle retient le gaz dans beaucoup de mousse, qui monte et déborde comme un volcan.",
      "cover_image_alt": "Une bouteille qui déborde de mousse colorée sur un plateau"
    },
    "vi": {
      "name": "Núi lửa mini",
      "short_description": "Trộn baking soda với giấm trong chai và xem bọt \"dung nham\" đầy màu sắc trào ra.",
      "phenomenon": "Bọt \"dung nham\" sẽ trào lên. Khí CO2 tạo bọt, còn nước rửa chén giúp bọt nổi nhiều và trông giống núi lửa.",
      "cover_image_alt": "Chai trào bọt màu trên một chiếc khay"
    }
  }$json$::jsonb,
  $json$[
    {"material": "bottle-or-cup", "amount": null},
    {"material": "baking-soda", "amount": "2–3 tablespoons", "translations": {"fr": {"amount": "2 à 3 cuillères à soupe"}, "vi": {"amount": "2–3 thìa"}}},
    {"material": "food-colouring", "amount": "A few drops", "translations": {"fr": {"amount": "Quelques gouttes"}, "vi": {"amount": "Vài giọt"}}},
    {"material": "dish-soap", "amount": "A little", "translations": {"fr": {"amount": "Un peu"}, "vi": {"amount": "Một chút"}}},
    {"material": "vinegar", "amount": null}
  ]$json$::jsonb,
  $json$[
    {"text": "Put 2–3 tablespoons of baking soda in the bottle.", "translations": {"fr": {"text": "Mets 2 à 3 cuillères à soupe de bicarbonate dans la bouteille."}, "vi": {"text": "Cho 2–3 thìa baking soda vào chai."}}},
    {"text": "Add a few drops of food colouring and a little dish soap.", "translations": {"fr": {"text": "Ajoute quelques gouttes de colorant et un peu de liquide vaisselle."}, "vi": {"text": "Thêm vài giọt phẩm màu và một chút nước rửa chén."}}},
    {"text": "Slowly pour in the vinegar.", "translations": {"fr": {"text": "Verse doucement le vinaigre."}, "vi": {"text": "Đổ giấm vào từ từ."}}}
  ]$json$::jsonb
)
on conflict (slug) do update set
  translations = excluded.translations,
  materials = excluded.materials,
  steps = excluded.steps;
