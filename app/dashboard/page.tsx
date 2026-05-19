import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getUserRecipes } from "@/lib/recipes";
import { Button } from "@/components/ui/button";
import { RecipeGrid } from "@/components/recipes/recipe-grid";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const recipes = user ? await getUserRecipes(user.id) : [];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Link href="/dashboard/recipes/new">
          <Button>
            <Plus className="h-4 w-4" />
            New recipe
          </Button>
        </Link>
      </div>
      <p className="mt-2 text-stone-600 dark:text-stone-400">
        You have {recipes.length} recipe{recipes.length !== 1 ? "s" : ""}.
      </p>
      <div className="mt-8">
        <RecipeGrid recipes={recipes.slice(0, 6)} />
      </div>
    </div>
  );
}
