-- Run ONLY if users signed up BEFORE schema.sql (missing profiles)

insert into public.profiles (id, username)
select
  u.id,
  'user_' || substr(replace(u.id::text, '-', ''), 1, 8)
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict (id) do nothing;
