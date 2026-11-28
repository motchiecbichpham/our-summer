-- The 8 Summer Stars levels and their toy badges (docs/specs/achievements.md, "Levels").
-- Runs after the toy seeds (014_hub-toy-*.sql): each level names its toy by slug.
insert into star_level (level, min_stars, hub_device_id, tagline, translations)
select v.level, v.min_stars, d.id, v.tagline, v.translations
from (values
  (1, 0, 'toy-wind-up-mouse', 'Just wound up and ready to go.',
   $json${"fr":{"tagline":"Tout juste remontée et prête à partir."},"vi":{"tagline":"Vừa lên dây cót, sẵn sàng xuất phát."}}$json$::jsonb),
  (2, 100, 'toy-spinning-top', 'Your first finished mission got things spinning.',
   $json${"fr":{"tagline":"Ta première mission terminée a tout fait tourner."},"vi":{"tagline":"Nhiệm vụ đầu tiên hoàn thành đã khiến mọi thứ quay tít."}}$json$::jsonb),
  (3, 250, 'toy-rubber-duck-captain', 'Steady through the bubbles.',
   $json${"fr":{"tagline":"Bien droit au milieu des bulles."},"vi":{"tagline":"Vững vàng giữa những bong bóng."}}$json$::jsonb),
  (4, 400, 'toy-paper-plane-pilot', 'Folding ideas into flight.',
   $json${"fr":{"tagline":"Plier des idées pour les faire voler."},"vi":{"tagline":"Gấp ý tưởng thành những chuyến bay."}}$json$::jsonb),
  (5, 600, 'toy-tin-robot', 'Gears turning, circuits humming.',
   $json${"fr":{"tagline":"Les engrenages tournent, les circuits ronronnent."},"vi":{"tagline":"Bánh răng quay, mạch điện ngân nga."}}$json$::jsonb),
  (6, 850, 'toy-jack-in-the-box', 'Full of surprises.',
   $json${"fr":{"tagline":"Plein de surprises."},"vi":{"tagline":"Đầy những bất ngờ."}}$json$::jsonb),
  (7, 1200, 'toy-kite-dragon', 'Riding the summer wind.',
   $json${"fr":{"tagline":"Porté par le vent d'été."},"vi":{"tagline":"Cưỡi làn gió mùa hè."}}$json$::jsonb),
  (8, 1600, 'toy-rocket-astronaut', 'The whole toy box looks up to you.',
   $json${"fr":{"tagline":"Tout le coffre à jouets t'admire."},"vi":{"tagline":"Cả hộp đồ chơi đều ngưỡng mộ bạn."}}$json$::jsonb)
) as v(level, min_stars, toy, tagline, translations)
join hub_device d on d.slug = v.toy
join hub_category c on c.id = d.category_id and c.shelf = 'toy'
on conflict (level) do update set
  min_stars = excluded.min_stars, hub_device_id = excluded.hub_device_id,
  tagline = excluded.tagline, translations = excluded.translations;

do $$
begin
  if (select count(*) from star_level) <> 8 then
    raise exception 'star_level needs all 8 levels, each with its toy on the toy shelf';
  end if;
end $$;
