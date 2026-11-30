-- The admin account: admin@gmail.com, password "password" (scrypt, see server/src/auth/passwords.ts).
-- Change the password after the first sign-in anywhere but a local database. Safe to run twice: an existing
-- account keeps its password and nickname, and is made an admin.
insert into app_user (email, nickname, password_hash, preferred_lang, is_admin) values
  ('admin@gmail.com', 'Admin',
   'scrypt$15$8$1$RCfHnOg2BR-6SiX4Nasg0Q$AD1zYbpN31FkYpgcos2YsxH19268kOzfQ3QA6hUn3KFlIHx7DNoMq10oNwbJRzFFixm7fDlg3RJY5NB0mflJIQ',
   'en', true)
on conflict (email) do update set is_admin = true;
