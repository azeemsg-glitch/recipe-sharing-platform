function missingEnvMessage(): string {
  return (
    "Missing Supabase environment variables. Add these to .env.local in the project root:\n\n" +
    "NEXT_PUBLIC_SUPABASE_URL=https://YOUR_REF.supabase.co\n" +
    "NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ... (anon public key)\n\n" +
    "Find them: Supabase Dashboard → Project Settings → API\n" +
    "Then restart the dev server (npm run dev)."
  );
}

export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    throw new Error(missingEnvMessage());
  }

  if (!url.includes(".supabase.co")) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL looks invalid. It should be like https://abcdefgh.supabase.co",
    );
  }

  if (!anonKey.startsWith("eyJ") || anonKey.length < 100) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY looks invalid. Use the long \"anon public\" JWT from " +
        "Supabase → Project Settings → API (not the service_role key or project ID).",
    );
  }

  return { url, anonKey };
}
