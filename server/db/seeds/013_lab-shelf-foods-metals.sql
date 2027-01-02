-- Device Hub lab shelf: two more categories for the 30 chemistry experiments. Their objects are in 014_hub-<slug>.sql.
-- Safe to run twice.
insert into hub_category (slug, shelf, name, sort_order, translations) values
  ('foods', 'lab', 'Foods', 7, $json${"fr":{"name":"Aliments"},"vi":{"name":"Thực phẩm"}}$json$::jsonb),
  ('metals', 'lab', 'Metals and electricity', 8, $json${"fr":{"name":"Métaux et électricité"},"vi":{"name":"Kim loại và điện"}}$json$::jsonb)
on conflict (slug) do update set
  shelf = excluded.shelf, name = excluded.name, sort_order = excluded.sort_order, translations = excluded.translations;
