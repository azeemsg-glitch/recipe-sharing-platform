import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getUserRecipes } from "@/lib/recipes";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { deleteRecipe, setRecipePublished } from "@/app/actions/recipes";

export const metadata = { title: "My Recipes" };

export default async function MyRecipesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const recipes = user ? await getUserRecipes(user.id) : [];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My recipes</h1>
        <Link href="/dashboard/recipes/new">
          <Button size="sm">
            <Plus className="h-4 w-4" />
            New
          </Button>
        </Link>
      </div>

      <ul className="mt-8 divide-y divide-stone-200 dark:divide-stone-800">
        {recipes.map((recipe) => (
          <li
            key={recipe.id}
            className="flex flex-wrap items-center justify-between gap-4 py-4"
          >
            <div>
              <Link
                href={recipe.published ? `/recipe/${recipe.slug}` : `/dashboard/recipes/${recipe.id}/edit`}
                className="font-medium hover:text-orange-600"
              >
                {recipe.title}
              </Link>
              <div className="mt-1 flex gap-2">
                <Badge variant={recipe.published ? "default" : "secondary"}>
                  {recipe.published ? "Published" : "Draft"}
                </Badge>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {!recipe.published && (
                <form action={setRecipePublished}>
                  <input type="hidden" name="recipeId" value={recipe.id} />
                  <input type="hidden" name="published" value="true" />
                  <Button type="submit" size="sm">
                    Publish
                  </Button>
                </form>
              )}
              {recipe.published && (
                <form action={setRecipePublished}>
                  <input type="hidden" name="recipeId" value={recipe.id} />
                  <input type="hidden" name="published" value="false" />
                  <Button type="submit" variant="secondary" size="sm">
                    Unpublish
                  </Button>
                </form>
              )}
              <Link href={`/dashboard/recipes/${recipe.id}/edit`}>
                <Button variant="outline" size="sm">
                  <Pencil className="h-4 w-4" />
                  Edit
                </Button>
              </Link>
              <form action={deleteRecipe}>
                <input type="hidden" name="recipeId" value={recipe.id} />
                <Button type="submit" variant="destructive" size="sm">
                  Delete
                </Button>
              </form>
            </div>
          </li>
        ))}
        {recipes.length === 0 && (
          <p className="py-8 text-stone-500">No recipes yet. Create your first one!</p>
        )}
      </ul>
    </div>
  );
}
