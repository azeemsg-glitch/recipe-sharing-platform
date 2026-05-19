import { RecipeCard } from "@/components/recipes/recipe-card";
import type { RecipeWithAuthor } from "@/types/database";

export function RecipeGrid({ recipes }: { recipes: RecipeWithAuthor[] }) {
  if (recipes.length === 0) {
    return (
      <p className="py-16 text-center text-stone-500">
        No recipes found. Be the first to share one!
      </p>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe} />
      ))}
    </div>
  );
}
