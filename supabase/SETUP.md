# Supabase database setup for CookShare

Follow these steps in order after creating your Supabase project and enabling **Email** auth.

## 1. Confirm `.env.local`

In your project root, `.env.local` should have (from **Project Settings → API**):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Restart `npm run dev` after any change.

## 2. Run main database script

1. Open [Supabase Dashboard](https://supabase.com/dashboard) → your project.
2. Go to **SQL Editor** → **New query**.
3. Open [`schema.sql`](./schema.sql) in this repo, copy **all** of it, paste into the editor.
4. Click **Run**.

You should see **Success**. This creates:

| Table | Purpose |
|-------|---------|
| `profiles` | Username, avatar, bio (one row per user) |
| `recipes` | Recipes with ingredients/instructions as JSON |
| `favorites` | Saved recipes |
| `categories` | Tags (Breakfast, Vegan, etc.) |
| `recipe_categories` | Links recipes to categories |

It also enables **Row Level Security (RLS)** and a trigger so every new signup gets a `profiles` row automatically.

## 3. Run storage script

1. **SQL Editor** → **New query**.
2. Copy all of [`storage.sql`](./storage.sql) → **Run**.

This creates public buckets `recipe-images` and `avatars` with upload policies.

## 4. Auth settings (email only)

In **Authentication → Providers**:

- **Email** enabled (you already did this).
- For local dev, optional: **Authentication → Email** → disable “Confirm email” so signups work instantly.

In **Authentication → URL configuration**, add:

- **Site URL**: `http://localhost:3000`
- **Redirect URLs**: `http://localhost:3000/auth/callback`

## 5. Backfill (only if needed)

If you created accounts **before** running `schema.sql`, run [`backfill-profiles.sql`](./backfill-profiles.sql) once in the SQL Editor.

## 6. Verify in the dashboard

**Table Editor** should show: `profiles`, `recipes`, `favorites`, `categories`, `recipe_categories`.

**Storage** should show: `recipe-images`, `avatars` (both public).

## 7. Test the app

1. `npm run dev` → http://localhost:3000
2. **Sign up** with email + username.
3. **Dashboard → New recipe** → create and publish a recipe.
4. Homepage / Explore should list it.

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `fetch failed` on homepage | Wrong URL/key in `.env.local`, or project paused; restart dev server |
| Signup works but no profile | Run `backfill-profiles.sql` |
| Cannot upload images | Run `storage.sql`; check buckets exist and are public |
| `relation "profiles" does not exist` | Run `schema.sql` |
| Recipe save permission denied | Confirm you’re logged in; RLS uses `auth.uid()` |
