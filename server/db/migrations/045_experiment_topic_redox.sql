-- A sixth experiment topic: oxidation, metals and electricity (rust, electrolysis, the lemon battery). Safe to run twice.
alter table experiment drop constraint if exists experiment_topic_check;
alter table experiment add constraint experiment_topic_check
  check (topic in ('acid_base', 'gases', 'colour_change', 'mixtures', 'crystals', 'redox'));
