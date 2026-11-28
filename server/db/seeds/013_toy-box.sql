-- The toy box: the hidden Device Hub shelf that holds the achievement badges (docs/specs/achievements.md).
-- Runs before the toy seeds (014_hub-toy-*.sql), which check their category is on the toy shelf.
insert into hub_category (slug, shelf, name, sort_order, translations) values
  ('toy-box', 'toy', 'Toy box', 1, $json${"fr":{"name":"Coffre à jouets"},"vi":{"name":"Hộp đồ chơi"}}$json$::jsonb)
on conflict (slug) do update set
  shelf = excluded.shelf, name = excluded.name, sort_order = excluded.sort_order, translations = excluded.translations;
