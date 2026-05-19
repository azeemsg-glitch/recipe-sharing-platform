# CookShare — Recipe Sharing Platform

A modern recipe-sharing app built with **Next.js 16**, **Supabase**, and **Tailwind CSS**.

## Features

- Email/password authentication (signup, login, password reset)
- User profiles with avatar and bio
- Create, edit, and publish recipes with images
- Browse, search, and filter recipes
- Save favorites
- SEO-friendly recipe pages with JSON-LD structured data
- Responsive UI

## Quick start

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a project.
2. In the **SQL Editor**, run the full script in [`supabase/schema.sql`](./supabase/schema.sql).
3. In **Storage**, create two **public** buckets:
   - `recipe-images`
   - `avatars`
4. Enable public read access on both buckets (Storage → Policies).

### 3. Environment variables

Copy the example file and fill in your Supabase credentials:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Find URL and anon key under **Project Settings → API**.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```
app/
  (auth)/          Login, signup, reset password
  dashboard/       Protected: recipes, saved, profile
  recipe/[slug]/   Public recipe detail
  profile/[username]/
  explore/         Browse & filter
  search/
components/        UI, recipes, auth, profile
lib/               Supabase clients, validations, queries
supabase/          SQL schema & RLS
```

## Deploy to Vercel

1. Push to GitHub.
2. Import the repo in [Vercel](https://vercel.com).
3. Add the same environment variables.
4. Set `NEXT_PUBLIC_SITE_URL` to your production URL.

## Storage policies (Supabase)

Add policies so authenticated users can upload:

- **recipe-images**: insert/update for `auth.uid()` folder
- **avatars**: insert/update for `auth.uid()` folder
- **select**: public for both buckets

## Tech stack

| Layer    | Technology        |
|----------|-------------------|
| Frontend | Next.js App Router |
| Styling  | Tailwind CSS v4   |
| Backend  | Supabase          |
| Auth     | Supabase Auth     |
| Database | PostgreSQL        |
| Storage  | Supabase Storage  |

## License

MIT
