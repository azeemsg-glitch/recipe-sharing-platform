"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function toggleFavorite(recipeId: string, slug: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in to save recipes." };

  const { data: existing } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", user.id)
    .eq("recipe_id", recipeId)
    .maybeSingle();

  if (existing) {
    await supabase.from("favorites").delete().eq("id", existing.id);
    revalidatePath(`/recipe/${slug}`);
    revalidatePath("/dashboard/saved");
    return { favorited: false };
  }

  await supabase.from("favorites").insert({
    user_id: user.id,
    recipe_id: recipeId,
  });
  revalidatePath(`/recipe/${slug}`);
  revalidatePath("/dashboard/saved");
  return { favorited: true };
}
