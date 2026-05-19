import { RecipeForm } from "@/components/recipes/recipe-form";
import { getCategories } from "@/lib/recipes";

export const metadata = { title: "New Recipe" };

export default async function NewRecipePage() {
  const categories = await getCategories();

  return (
    <div>
      <h1 className="text-2xl font-bold">Create recipe</h1>
      <p className="mt-2 text-stone-600 dark:text-stone-400">
        Share your dish with the CookShare community.
      </p>
      <div className="mt-8">
        <RecipeForm categories={categories} />
      </div>
    </div>
  );
}
