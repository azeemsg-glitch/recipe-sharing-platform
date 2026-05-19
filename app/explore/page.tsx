import { RecipeGrid } from "@/components/recipes/recipe-grid";
import { getCategories, getPublishedRecipes } from "@/lib/recipes";
import type { RecipeSort } from "@/lib/recipes";
import Link from "next/link";

export const metadata = { title: "Explore Recipes" };

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{
    sort?: RecipeSort;
    category?: string;
    difficulty?: string;
  }>;
}) {
  const params = await searchParams;
  const sort = params.sort ?? "newest";
  const recipes = await getPublishedRecipes({
    sort,
    limit: 24,
    categorySlug: params.category,
    difficulty: params.difficulty,
  });
  const categories = await getCategories();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold">Explore recipes</h1>
      <p className="mt-2 text-stone-600 dark:text-stone-400">
        Browse community recipes by category and popularity.
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        {[
          { label: "Newest", value: "newest" },
          { label: "Most viewed", value: "views" },
        ].map((s) => (
          <Link
            key={s.value}
            href={`/explore?sort=${s.value}${params.category ? `&category=${params.category}` : ""}`}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              sort === s.value
                ? "bg-orange-600 text-white"
                : "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300"
            }`}
          >
            {s.label}
          </Link>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={`/explore?sort=${sort}`}
          className={`rounded-full px-3 py-1 text-sm ${
            !params.category ? "bg-orange-100 text-orange-800" : "bg-stone-100 dark:bg-stone-800"
          }`}
        >
          All
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/explore?sort=${sort}&category=${cat.slug}`}
            className={`rounded-full px-3 py-1 text-sm ${
              params.category === cat.slug
                ? "bg-orange-100 text-orange-800"
                : "bg-stone-100 dark:bg-stone-800"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="mt-10">
        <RecipeGrid recipes={recipes} />
      </div>
    </div>
  );
}
