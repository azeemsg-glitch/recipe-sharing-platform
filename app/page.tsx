import Link from "next/link";
import { ArrowRight, TrendingUp } from "lucide-react";
import { RecipeGrid } from "@/components/recipes/recipe-grid";
import { Button } from "@/components/ui/button";
import { getPublishedRecipes } from "@/lib/recipes";

export default async function HomePage() {
  const [latest, trending] = await Promise.all([
    getPublishedRecipes({ sort: "newest", limit: 6 }),
    getPublishedRecipes({ sort: "views", limit: 6 }),
  ]);

  return (
    <div>
      <section className="border-b border-stone-200 bg-gradient-to-br from-orange-50 to-amber-50 dark:border-stone-800 dark:from-orange-950/30 dark:to-stone-950">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl dark:text-stone-50">
            Share recipes. Inspire cooks.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-stone-600 dark:text-stone-400">
            CookShare is where home cooks and food lovers discover, save, and share
            their favorite dishes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/explore">
              <Button size="lg">
                Explore recipes
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline">
                Join free
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-2xl font-semibold">
            <TrendingUp className="h-6 w-6 text-orange-600" />
            Trending
          </h2>
          <Link href="/explore?sort=views" className="text-sm text-orange-600 hover:underline">
            View all
          </Link>
        </div>
        <RecipeGrid recipes={trending} />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Latest recipes</h2>
          <Link href="/explore" className="text-sm text-orange-600 hover:underline">
            View all
          </Link>
        </div>
        <RecipeGrid recipes={latest} />
      </section>
    </div>
  );
}
