import { RecipeGrid } from "@/components/recipes/recipe-grid";
import { searchRecipes } from "@/lib/recipes";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export const metadata = { title: "Search Recipes" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; difficulty?: string }>;
}) {
  const params = await searchParams;
  const q = params.q ?? "";
  const recipes = q ? await searchRecipes(q, { difficulty: params.difficulty }) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold">Search recipes</h1>
      <form className="mt-6 flex flex-wrap items-end gap-4" action="/search" method="get">
        <div className="min-w-[200px] flex-1 space-y-2">
          <Label htmlFor="q">Search</Label>
          <Input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Title, description..."
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="difficulty">Difficulty</Label>
          <select
            id="difficulty"
            name="difficulty"
            defaultValue={params.difficulty ?? ""}
            className="flex h-10 rounded-lg border border-stone-300 bg-white px-3 text-sm dark:border-stone-600 dark:bg-stone-950"
          >
            <option value="">Any</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
        <Button type="submit">Search</Button>
      </form>

      <div className="mt-10">
        {q ? (
          <>
            <p className="mb-6 text-stone-500">
              {recipes.length} result{recipes.length !== 1 ? "s" : ""} for &ldquo;{q}&rdquo;
            </p>
            <RecipeGrid recipes={recipes} />
          </>
        ) : (
          <p className="text-stone-500">Enter a search term to find recipes.</p>
        )}
      </div>
    </div>
  );
}
