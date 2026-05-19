import { notFound } from "next/navigation";
import { RecipeForm } from "@/components/recipes/recipe-form";
import { createClient } from "@/lib/supabase/server";
import { getCategories } from "@/lib/recipes";
import type { Recipe } from "@/types/database";

export const metadata = { title: "Edit Recipe" };

export default async function EditRecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: recipe } = await supabase
    .from("recipes")
    .select("*")
    .eq("id", id)
    .eq("user_id", user?.id ?? "")
    .single();

  if (!recipe) notFound();

  const { data: links } = await supabase
    .from("recipe_categories")
    .select("category_id")
    .eq("recipe_id", id);

  const categories = await getCategories();

  return (
    <div>
      <h1 className="text-2xl font-bold">Edit recipe</h1>
      <div className="mt-8">
        <RecipeForm
          categories={categories}
          recipe={recipe as Recipe}
          categoryIds={links?.map((l) => l.category_id) ?? []}
        />
      </div>
    </div>
  );
}
