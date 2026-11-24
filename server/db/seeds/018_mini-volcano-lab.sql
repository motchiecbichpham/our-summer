-- The mini volcano's virtual lab (docs/specs/experiment-practice.md, "Provisional example: mini volcano").
-- Provisional until the substances and tools are provided: replace the lists here when they are.
-- Safe to run twice: every statement sets the same values again.

-- The tools and the extra substance the lab adds to the five materials of 009_mini-volcano.sql.
insert into material (slug, name, kind, translations) values
  ('tablespoon', 'Tablespoon', 'equipment', $json${"fr": {"name": "Cuillère à soupe"}, "vi": {"name": "Thìa canh"}}$json$::jsonb),
  ('tray', 'Tray', 'equipment', $json${"fr": {"name": "Plateau"}, "vi": {"name": "Khay"}}$json$::jsonb),
  ('salt', 'Salt', 'ingredient', $json${"fr": {"name": "Sel"}, "vi": {"name": "Muối"}}$json$::jsonb)
on conflict (slug) do update set name = excluded.name, kind = excluded.kind, translations = excluded.translations;

update material m set lab = v.lab
from (values
  ('bottle-or-cup', $json${
    "roles": ["container"], "capacity": 20, "hub_device": "bottle-or-cup",
    "description": "A clear plastic bottle or a cup. The mix goes in here, and the reaction happens inside.",
    "translations": {
      "fr": {"description": "Une bouteille en plastique transparente ou un verre. On y met le mélange, et la réaction se passe dedans."},
      "vi": {"description": "Chai nhựa trong hoặc cốc. Hỗn hợp được cho vào đây, và phản ứng xảy ra bên trong."}
    }
  }$json$::jsonb),
  ('baking-soda', $json${
    "roles": ["substance"], "form": "powder", "unit": "tbsp", "measure": "tablespoon", "hub_device": "baking-soda",
    "description": "A white powder (sodium bicarbonate). It is a base: it fizzes when it meets an acid.",
    "translations": {
      "fr": {"description": "Une poudre blanche (bicarbonate de sodium). C'est une base : elle pétille au contact d'un acide."},
      "vi": {"description": "Bột trắng (natri bicacbonat). Đây là một bazơ: nó sủi bọt khi gặp axit."}
    }
  }$json$::jsonb),
  ('food-colouring', $json${
    "roles": ["substance"], "form": "liquid", "unit": "drop", "colour_token": "--color-3d-lava", "hub_device": "food-colouring",
    "description": "A few drops colour a whole mix. It doesn't react: it only adds colour.",
    "translations": {
      "fr": {"description": "Quelques gouttes colorent tout un mélange. Il ne réagit pas : il ajoute seulement de la couleur."},
      "vi": {"description": "Vài giọt là đủ tô màu cả hỗn hợp. Phẩm màu không phản ứng: nó chỉ tạo màu."}
    }
  }$json$::jsonb),
  ('dish-soap', $json${
    "roles": ["substance"], "form": "gel", "unit": "squirt", "hub_device": "dish-soap",
    "description": "Washing-up liquid. It traps gas bubbles and turns them into foam.",
    "translations": {
      "fr": {"description": "Du liquide vaisselle. Il retient les bulles de gaz et en fait de la mousse."},
      "vi": {"description": "Nước rửa chén. Nó giữ các bọt khí lại và biến chúng thành bọt."}
    }
  }$json$::jsonb),
  ('vinegar', $json${
    "roles": ["substance"], "form": "liquid", "unit": "splash", "hub_device": "vinegar",
    "description": "A weak acid (about 5% acetic acid). It fizzes with baking soda.",
    "translations": {
      "fr": {"description": "Un acide faible (environ 5 % d'acide acétique). Il pétille avec le bicarbonate."},
      "vi": {"description": "Một axit yếu (khoảng 5% axit axetic). Nó sủi bọt khi gặp baking soda."}
    }
  }$json$::jsonb),
  ('tablespoon', $json${
    "roles": ["measure", "stirrer"], "hub_device": "tablespoon",
    "description": "A big spoon for measuring powders, one spoonful at a time. You can stir with it too.",
    "translations": {
      "fr": {"description": "Une grande cuillère pour mesurer les poudres, une cuillerée à la fois. On peut aussi remuer avec."},
      "vi": {"description": "Thìa lớn để đong bột, mỗi lần một thìa. Cũng có thể dùng để khuấy."}
    }
  }$json$::jsonb),
  ('tray', $json${
    "roles": ["surface"], "hub_device": "tray",
    "description": "A flat tray to stand things on. It catches anything that spills over.",
    "translations": {
      "fr": {"description": "Un plateau plat pour poser les choses. Il récupère ce qui déborde."},
      "vi": {"description": "Khay phẳng để đặt đồ lên. Nó hứng những gì bị trào ra."}
    }
  }$json$::jsonb),
  ('salt', $json${
    "roles": ["substance"], "form": "powder", "unit": "tbsp", "measure": "tablespoon", "hub_device": "table-salt",
    "description": "Table salt: small white crystals that look a lot like baking soda.",
    "translations": {
      "fr": {"description": "Du sel de table : de petits cristaux blancs qui ressemblent beaucoup au bicarbonate."},
      "vi": {"description": "Muối ăn: những tinh thể nhỏ màu trắng trông rất giống baking soda."}
    }
  }$json$::jsonb)
) as v (slug, lab)
where m.slug = v.slug;

update experiment set practice = $json${
  "items": [
    {"material": "baking-soda", "needed": true, "quantity": 1},
    {"material": "salt", "needed": false, "quantity": 1},
    {"material": "vinegar", "needed": true, "quantity": 1},
    {"material": "food-colouring", "needed": true, "quantity": 1},
    {"material": "dish-soap", "needed": true, "quantity": 1},
    {"material": "tablespoon", "needed": true, "quantity": 1},
    {"material": "tray", "needed": true, "quantity": 1},
    {"material": "bottle-or-cup", "needed": true, "quantity": 1}
  ],
  "start": [],
  "goal": [
    {"step": 1, "action": "place", "subject": "tray", "target": null},
    {"step": 1, "action": "place", "subject": "bottle-or-cup", "target": "tray"},
    {"step": 1, "action": "add", "subject": "baking-soda", "target": "bottle-or-cup", "min_units": 2, "max_units": 3},
    {"step": 2, "action": "add", "subject": "food-colouring", "target": "bottle-or-cup", "min_units": 1, "max_units": 5},
    {"step": 2, "action": "add", "subject": "dish-soap", "target": "bottle-or-cup", "min_units": 1, "max_units": 2},
    {"step": 3, "action": "add", "subject": "vinegar", "target": "bottle-or-cup", "min_units": 3, "max_units": 10}
  ],
  "reactions": [
    {"effect": "bubbles", "is_goal": false, "inputs": [
      {"material": "baking-soda", "min_units": 2}, {"material": "vinegar", "min_units": 3}
    ]},
    {"effect": "foam", "is_goal": true, "inputs": [
      {"material": "baking-soda", "min_units": 2}, {"material": "vinegar", "min_units": 3}, {"material": "dish-soap", "min_units": 1}
    ]}
  ]
}$json$::jsonb
where slug = 'mini-volcano';
