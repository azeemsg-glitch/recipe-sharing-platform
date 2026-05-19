import Image from "next/image";
import { notFound } from "next/navigation";
import { RecipeGrid } from "@/components/recipes/recipe-grid";
import { getProfileByUsername, getUserRecipes } from "@/lib/recipes";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return { title: `@${username}` };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getProfileByUsername(username);
  if (!profile) notFound();

  const recipes = await getUserRecipes(profile.id);
  const published = recipes.filter((r) => r.published);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <div className="relative h-24 w-24 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
          {profile.avatar_url ? (
            <Image
              src={profile.avatar_url}
              alt={profile.username}
              fill
              className="object-cover"
            />
          ) : (
            <span className="flex h-full items-center justify-center text-3xl font-bold text-stone-400">
              {profile.username[0]?.toUpperCase()}
            </span>
          )}
        </div>
        <div className="text-center sm:text-left">
          <h1 className="text-2xl font-bold">@{profile.username}</h1>
          {profile.bio && (
            <p className="mt-2 max-w-xl text-stone-600 dark:text-stone-400">
              {profile.bio}
            </p>
          )}
        </div>
      </div>

      <h2 className="mt-12 text-xl font-semibold">Recipes</h2>
      <div className="mt-6">
        <RecipeGrid recipes={published} />
      </div>
    </div>
  );
}
