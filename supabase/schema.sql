-- CookShare: run this in the Supabase SQL Editor

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique not null,
  avatar_url text,
  bio text,
  created_at timestamptz default now() not null
);

-- Recipes
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  slug text unique not null,
  description text,
  ingredients jsonb not null default '[]'::jsonb,
  instructions jsonb not null default '[]'::jsonb,
  prep_time int,
  cook_time int,
  servings int,
  difficulty text check (difficulty in ('easy', 'medium', 'hard')),
  image_url text,
  published boolean default false not null,
  views int default 0 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

create index if not exists recipes_published_created_idx
  on public.recipes (published, created_at desc);
create index if not exists recipes_views_idx on public.recipes (views desc);
create index if not exists recipes_user_id_idx on public.recipes (user_id);

-- Favorites
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  created_at timestamptz default now() not null,
  unique (user_id, recipe_id)
);

-- Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null
);

create table if not exists public.recipe_categories (
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  primary key (recipe_id, category_id)
);

-- Seed categories
insert into public.categories (name, slug) values
  ('Breakfast', 'breakfast'),
  ('Lunch', 'lunch'),
  ('Dinner', 'dinner'),
  ('Dessert', 'dessert'),
  ('Vegetarian', 'vegetarian'),
  ('Vegan', 'vegan'),
  ('Quick & Easy', 'quick-easy'),
  ('Healthy', 'healthy')
on conflict (slug) do nothing;

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  base_username text;
  final_username text;
  suffix int := 0;
begin
  base_username := coalesce(
    nullif(trim(new.raw_user_meta_data->>'username'), ''),
    split_part(new.email, '@', 1)
  );
  base_username := regexp_replace(lower(base_username), '[^a-z0-9_]', '', 'g');
  if length(base_username) < 3 then
    base_username := 'chef';
  end if;
  final_username := base_username;
  while exists (select 1 from public.profiles where username = final_username) loop
    suffix := suffix + 1;
    final_username := base_username || suffix::text;
  end loop;
  insert into public.profiles (id, username)
  values (new.id, final_username);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists recipes_updated_at on public.recipes;
create trigger recipes_updated_at
  before update on public.recipes
  for each row execute function public.set_updated_at();

-- RLS
alter table public.profiles enable row level security;
alter table public.recipes enable row level security;
alter table public.favorites enable row level security;
alter table public.categories enable row level security;
alter table public.recipe_categories enable row level security;

-- Profiles policies
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Recipes policies
create policy "Published recipes are viewable by everyone"
  on public.recipes for select
  using (published = true or auth.uid() = user_id);
create policy "Users can insert own recipes"
  on public.recipes for insert with check (auth.uid() = user_id);
create policy "Users can update own recipes"
  on public.recipes for update using (auth.uid() = user_id);
create policy "Users can delete own recipes"
  on public.recipes for delete using (auth.uid() = user_id);

-- Favorites policies
create policy "Users can view own favorites"
  on public.favorites for select using (auth.uid() = user_id);
create policy "Users can insert own favorites"
  on public.favorites for insert with check (auth.uid() = user_id);
create policy "Users can delete own favorites"
  on public.favorites for delete using (auth.uid() = user_id);

-- Categories (read-only for clients)
create policy "Categories are viewable by everyone"
  on public.categories for select using (true);
create policy "Recipe categories are viewable by everyone"
  on public.recipe_categories for select using (true);
create policy "Owners can manage recipe categories"
  on public.recipe_categories for all
  using (
    exists (
      select 1 from public.recipes r
      where r.id = recipe_id and r.user_id = auth.uid()
    )
  );

-- Storage buckets (create in Supabase Dashboard → Storage)
-- Bucket: recipe-images (public)
-- Bucket: avatars (public)
-- Policies: authenticated users upload to own folder; public read

-- Example storage policies (adjust bucket names if needed):
-- create policy "Public read recipe images" on storage.objects for select using (bucket_id = 'recipe-images');
-- create policy "Auth upload recipe images" on storage.objects for insert with check (bucket_id = 'recipe-images' and auth.role() = 'authenticated');
