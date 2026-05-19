import { createClient } from "@/lib/supabase/server";
import { getSavedRecipes } from "@/lib/recipes";
import { RecipeGrid } from "@/components/recipes/recipe-grid";

export const metadata = { title: "Saved Recipes" };

export default async function SavedPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const recipes = user ? await getSavedRecipes(user.id) : [];

  return (
    <div>
      <h1 className="text-2xl font-bold">Saved recipes</h1>
      <p className="mt-2 text-stone-600 dark:text-stone-400">
        Recipes you&apos;ve bookmarked.
      </p>
      <div className="mt-8">
        <RecipeGrid recipes={recipes} />
      </div>
    </div>
  );
}
