-- Admins can create, edit and delete case studies and experiments (/api/admin). Safe to run twice.
alter table app_user add column if not exists is_admin boolean not null default false;
