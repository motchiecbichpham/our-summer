-- The rainbow milk experiment's virtual lab (docs/experiments/004-rainbow-milk.md, "Virtual lab").
-- Safe to run twice: every statement sets the same values again.
-- Step 3 (dipping the swab in soap) has no goal rows: on the bench the soap goes in at step 4, with the touch.

update material m set lab = v.lab
from (values
  ('whole-milk', $json${
    "roles": ["substance"], "form": "liquid", "unit": "splash", "colour_token": "--color-3d-milk", "hub_device": "whole-milk",
    "description": "Milk with all its fat. Drops of colour sit on top of it without mixing.",
    "translations": {
      "fr": {"description": "Du lait avec toute sa matière grasse. Les gouttes de couleur restent à sa surface sans se mélanger."},
      "vi": {"description": "Sữa còn nguyên chất béo. Các giọt màu nằm trên mặt sữa mà không hòa lẫn."}
    }
  }$json$::jsonb),
  ('shallow-plate', $json${
    "roles": ["container"], "capacity": 14, "hub_device": "shallow-plate",
    "description": "A plate with a low rim. The milk goes in here, in a thin layer.",
    "translations": {
      "fr": {"description": "Une assiette au bord bas. On y verse le lait en une couche fine."},
      "vi": {"description": "Đĩa có vành thấp. Sữa được rót vào đây thành một lớp mỏng."}
    }
  }$json$::jsonb),
  ('cotton-swab', $json${
    "roles": ["stirrer"], "hub_device": "cotton-swab",
    "description": "A thin stick with cotton at each end. Touch the middle of the milk with it and hold it still.",
    "translations": {
      "fr": {"description": "Un petit bâton avec du coton à chaque bout. Touche le centre du lait avec et ne bouge plus."},
      "vi": {"description": "Que nhỏ có bông ở hai đầu. Chạm nó vào giữa mặt sữa và giữ yên."}
    }
  }$json$::jsonb)
) as v (slug, lab)
where m.slug = v.slug;

update experiment set practice = $json${
  "items": [
    {"material": "whole-milk", "needed": true, "quantity": 1},
    {"material": "food-colouring", "needed": true, "quantity": 1},
    {"material": "dish-soap", "needed": true, "quantity": 1},
    {"material": "cotton-swab", "needed": true, "quantity": 1},
    {"material": "shallow-plate", "needed": true, "quantity": 1}
  ],
  "start": [],
  "goal": [
    {"step": 1, "action": "place", "subject": "shallow-plate", "target": null},
    {"step": 1, "action": "add", "subject": "whole-milk", "target": "shallow-plate", "min_units": 2, "max_units": 5},
    {"step": 2, "action": "add", "subject": "food-colouring", "target": "shallow-plate", "min_units": 2, "max_units": 6},
    {"step": 4, "action": "add", "subject": "dish-soap", "target": "shallow-plate", "min_units": 1, "max_units": 1},
    {"step": 4, "action": "stir", "subject": null, "target": "shallow-plate"}
  ],
  "reactions": [
    {"effect": "swirl", "is_goal": true, "inputs": [
      {"material": "whole-milk", "min_units": 2}, {"material": "food-colouring", "min_units": 2}, {"material": "dish-soap", "min_units": 1}
    ]}
  ]
}$json$::jsonb
where slug = 'rainbow-milk';
