-- The images moved into the database. The first image tables (case_study_image, experiment_image) are gone since
-- 018_cover_columns.sql: a cover now lives in its owner's row and a material view on its Device Hub object.
alter table case_study drop column if exists cover_image_url;
alter table experiment drop column if exists cover_image_url;
