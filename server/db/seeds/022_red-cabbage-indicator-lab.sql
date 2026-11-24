-- The red cabbage experiment's virtual lab (docs/experiments/002-red-cabbage-indicator.md, "Virtual lab").
-- Safe to run twice: every statement sets the same values again.
-- Steps 1 (soaking the cabbage) and 4 (comparing) happen off the bench, so they have no goal rows.

update material m set lab = v.lab
from (values
  ('red-cabbage-juice', $json${
    "roles": ["substance"], "form": "liquid", "unit": "splash", "colour_token": "--color-3d-cabbage", "hub_device": "red-cabbage-juice",
    "description": "Purple juice from red cabbage. Its colour shows the pH: pink in an acid, purple in water, green in a base.",
    "translations": {
      "fr": {"description": "Le jus violet du chou rouge. Sa couleur montre le pH : rose dans un acide, violet dans l'eau, vert dans une base."},
      "vi": {"description": "Nước tím từ bắp cải tím. Màu của nó cho biết độ pH: hồng trong axit, tím trong nước, xanh lá trong bazơ."}
    }
  }$json$::jsonb),
  ('lemon-juice', $json${
    "roles": ["substance"], "form": "liquid", "unit": "splash", "hub_device": "lemon-juice",
    "description": "Juice squeezed from lemons. It is a weak acid (citric acid).",
    "translations": {
      "fr": {"description": "Le jus pressé des citrons. C'est un acide faible (l'acide citrique)."},
      "vi": {"description": "Nước vắt từ quả chanh. Đây là một axit yếu (axit xitric)."}
    }
  }$json$::jsonb),
  ('water', $json${
    "roles": ["substance"], "form": "liquid", "unit": "splash", "hub_device": "water",
    "description": "Plain water. It is neutral: neither an acid nor a base.",
    "translations": {
      "fr": {"description": "De l'eau. Elle est neutre : ni acide, ni base."},
      "vi": {"description": "Nước lọc. Nước trung tính: không phải axit, cũng không phải bazơ."}
    }
  }$json$::jsonb)
) as v (slug, lab)
where m.slug = v.slug;

update experiment set practice = $json${
  "items": [
    {"material": "red-cabbage-juice", "needed": true, "quantity": 1},
    {"material": "water", "needed": true, "quantity": 1},
    {"material": "vinegar", "needed": true, "quantity": 1},
    {"material": "lemon-juice", "needed": true, "quantity": 1},
    {"material": "baking-soda", "needed": true, "quantity": 1},
    {"material": "tablespoon", "needed": true, "quantity": 1},
    {"material": "bottle-or-cup", "needed": true, "quantity": 4}
  ],
  "start": [],
  "goal": [
    {"step": 2, "action": "place", "subject": "bottle-or-cup", "target": null},
    {"step": 2, "action": "add", "subject": "red-cabbage-juice", "target": "bottle-or-cup", "instance": 1, "min_units": 2, "max_units": 4},
    {"step": 2, "action": "add", "subject": "red-cabbage-juice", "target": "bottle-or-cup", "instance": 2, "min_units": 2, "max_units": 4},
    {"step": 2, "action": "add", "subject": "red-cabbage-juice", "target": "bottle-or-cup", "instance": 3, "min_units": 2, "max_units": 4},
    {"step": 2, "action": "add", "subject": "red-cabbage-juice", "target": "bottle-or-cup", "instance": 4, "min_units": 2, "max_units": 4},
    {"step": 3, "action": "add", "subject": "water", "target": "bottle-or-cup", "instance": 1, "min_units": 1, "max_units": 3},
    {"step": 3, "action": "add", "subject": "vinegar", "target": "bottle-or-cup", "instance": 2, "min_units": 1, "max_units": 3},
    {"step": 3, "action": "add", "subject": "lemon-juice", "target": "bottle-or-cup", "instance": 3, "min_units": 1, "max_units": 3},
    {"step": 3, "action": "add", "subject": "baking-soda", "target": "bottle-or-cup", "instance": 4, "min_units": 1, "max_units": 1}
  ],
  "reactions": [
    {"effect": "colour", "is_goal": false, "colour_token": "--color-3d-acid", "inputs": [
      {"material": "red-cabbage-juice", "min_units": 2}, {"material": "vinegar", "min_units": 1}
    ]},
    {"effect": "colour", "is_goal": false, "colour_token": "--color-3d-acid", "inputs": [
      {"material": "red-cabbage-juice", "min_units": 2}, {"material": "lemon-juice", "min_units": 1}
    ]},
    {"effect": "colour", "is_goal": true, "colour_token": "--color-3d-base", "inputs": [
      {"material": "red-cabbage-juice", "min_units": 2}, {"material": "baking-soda", "min_units": 1}
    ]}
  ]
}$json$::jsonb
where slug = 'red-cabbage-indicator';
