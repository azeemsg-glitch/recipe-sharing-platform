import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Users } from "lucide-react";
import { FavoriteButton } from "@/components/recipes/favorite-button";
import { Badge } from "@/components/ui/badge";
import { incrementViews } from "@/app/actions/recipes";
import { createClient } from "@/lib/supabase/server";
import { getRecipeBySlug, isRecipeFavorited } from "@/lib/recipes";
import { formatMinutes } from "@/lib/utils";
import type { Ingredient } from "@/types/database";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const recipe = await getRecipeBySlug(slug);
  if (!recipe) return { title: "Recipe not found" };
  return {
    title: recipe.title,
    description: recipe.description ?? `Recipe by @${recipe.profiles?.username}`,
    openGraph: recipe.image_url ? { images: [recipe.image_url] } : undefined,
  };
}

export default async function RecipePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const recipe = await getRecipeBySlug(slug);
  if (!recipe || !recipe.published) notFound();

  await incrementViews(recipe.id);
  const recipeFresh = (await getRecipeBySlug(slug)) ?? recipe;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const favorited = user
    ? await isRecipeFavorited(user.id, recipe.id)
    : false;

  const author = recipeFresh.profiles?.username ?? "chef";
  const ingredients = recipeFresh.ingredients as Ingredient[];
  const instructions = recipeFresh.instructions as string[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipeFresh.title,
    description: recipeFresh.description,
    image: recipeFresh.image_url,
    author: { "@type": "Person", name: author },
    prepTime: recipeFresh.prep_time ? `PT${recipeFresh.prep_time}M` : undefined,
    cookTime: recipeFresh.cook_time ? `PT${recipeFresh.cook_time}M` : undefined,
    recipeYield: recipeFresh.servings?.toString(),
    recipeIngredient: ingredients.map(
      (i) => [i.quantity, i.unit, i.name].filter(Boolean).join(" "),
    ),
    recipeInstructions: instructions.map((text, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      text,
    })),
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {recipeFresh.image_url && (
        <div className="relative mb-8 aspect-video overflow-hidden rounded-2xl bg-stone-100 dark:bg-stone-800">
          <Image
            src={recipeFresh.image_url}
            alt={recipeFresh.title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
      )}

      <header className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-3xl font-bold sm:text-4xl">{recipeFresh.title}</h1>
          <FavoriteButton
            recipeId={recipeFresh.id}
            slug={recipeFresh.slug}
            initialFavorited={favorited}
            signedIn={!!user}
          />
        </div>
        <p className="text-stone-600 dark:text-stone-400">
          by{" "}
          <Link
            href={`/profile/${author}`}
            className="font-medium text-orange-600 hover:underline"
          >
            @{author}
          </Link>
        </p>
        {recipeFresh.description && (
          <p className="text-lg text-stone-700 dark:text-stone-300">
            {recipeFresh.description}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {recipeFresh.difficulty && (
            <Badge className="capitalize">{recipeFresh.difficulty}</Badge>
          )}
          {recipeFresh.prep_time != null && (
            <span className="flex items-center gap-1 text-sm text-stone-500">
              <Clock className="h-4 w-4" />
              Prep {formatMinutes(recipeFresh.prep_time)}
            </span>
          )}
          {recipeFresh.cook_time != null && (
            <span className="flex items-center gap-1 text-sm text-stone-500">
              <Clock className="h-4 w-4" />
              Cook {formatMinutes(recipeFresh.cook_time)}
            </span>
          )}
          {recipeFresh.servings != null && (
            <span className="flex items-center gap-1 text-sm text-stone-500">
              <Users className="h-4 w-4" />
              {recipeFresh.servings} servings
            </span>
          )}
        </div>
      </header>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Ingredients</h2>
        <ul className="mt-4 space-y-2">
          {ingredients.map((ing, i) => (
            <li key={i} className="flex gap-2 text-stone-700 dark:text-stone-300">
              <span className="text-orange-600">•</span>
              {[ing.quantity, ing.unit, ing.name].filter(Boolean).join(" ")}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Instructions</h2>
        <ol className="mt-4 space-y-6">
          {instructions.map((step, i) => (
            <li key={i} className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-600 text-sm font-bold text-white">
                {i + 1}
              </span>
              <p className="pt-1 text-stone-700 dark:text-stone-300">{step}</p>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}
