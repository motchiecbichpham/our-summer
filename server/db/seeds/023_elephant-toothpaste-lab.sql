-- The elephant toothpaste experiment's virtual lab (docs/experiments/003-elephant-toothpaste.md, "Virtual lab").
-- Safe to run twice: every statement sets the same values again.
-- The bench has no "pour a cup into the bottle" action, so the warm water and the yeast of steps 3 and 4 go
-- straight into the bottle at step 4; step 3 has no goal rows.

update material m set lab = v.lab
from (values
  ('hydrogen-peroxide', $json${
    "roles": ["substance"], "form": "liquid", "unit": "splash", "hub_device": "hydrogen-peroxide",
    "description": "A 3% solution from the pharmacy. On its own it slowly breaks down into water and oxygen gas.",
    "translations": {
      "fr": {"description": "Une solution à 3 % de la pharmacie. Seule, elle se décompose lentement en eau et en oxygène."},
      "vi": {"description": "Dung dịch 3% mua ở hiệu thuốc. Để riêng, nó tự phân hủy rất chậm thành nước và khí oxy."}
    }
  }$json$::jsonb),
  ('dry-yeast', $json${
    "roles": ["substance"], "form": "powder", "unit": "tbsp", "measure": "tablespoon", "hub_device": "dry-yeast",
    "description": "Dry baker's yeast. Here it is a catalyst: it makes hydrogen peroxide break down very fast.",
    "translations": {
      "fr": {"description": "De la levure de boulanger sèche. Ici, c'est un catalyseur : elle fait se décomposer l'eau oxygénée très vite."},
      "vi": {"description": "Men nở khô. Ở đây nó là chất xúc tác: làm oxy già phân hủy rất nhanh."}
    }
  }$json$::jsonb)
) as v (slug, lab)
where m.slug = v.slug;

update experiment set practice = $json${
  "items": [
    {"material": "hydrogen-peroxide", "needed": true, "quantity": 1},
    {"material": "dish-soap", "needed": true, "quantity": 1},
    {"material": "food-colouring", "needed": true, "quantity": 1},
    {"material": "water", "needed": true, "quantity": 1},
    {"material": "dry-yeast", "needed": true, "quantity": 1},
    {"material": "tablespoon", "needed": true, "quantity": 1},
    {"material": "tray", "needed": true, "quantity": 1},
    {"material": "bottle-or-cup", "needed": true, "quantity": 1}
  ],
  "start": [],
  "goal": [
    {"step": 1, "action": "place", "subject": "tray", "target": null},
    {"step": 1, "action": "place", "subject": "bottle-or-cup", "target": "tray"},
    {"step": 2, "action": "add", "subject": "hydrogen-peroxide", "target": "bottle-or-cup", "min_units": 3, "max_units": 6},
    {"step": 2, "action": "add", "subject": "dish-soap", "target": "bottle-or-cup", "min_units": 1, "max_units": 2},
    {"step": 2, "action": "add", "subject": "food-colouring", "target": "bottle-or-cup", "min_units": 1, "max_units": 5},
    {"step": 4, "action": "add", "subject": "water", "target": "bottle-or-cup", "min_units": 1, "max_units": 2},
    {"step": 4, "action": "add", "subject": "dry-yeast", "target": "bottle-or-cup", "min_units": 1, "max_units": 1}
  ],
  "reactions": [
    {"effect": "bubbles", "is_goal": false, "inputs": [
      {"material": "hydrogen-peroxide", "min_units": 3}, {"material": "dry-yeast", "min_units": 1}
    ]},
    {"effect": "foam", "is_goal": true, "inputs": [
      {"material": "hydrogen-peroxide", "min_units": 3}, {"material": "dry-yeast", "min_units": 1}, {"material": "dish-soap", "min_units": 1}
    ]}
  ]
}$json$::jsonb
where slug = 'elephant-toothpaste';
