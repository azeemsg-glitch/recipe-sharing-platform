import { createClient } from "@/lib/supabase/server";
import type { RecipeWithAuthor } from "@/types/database";

export type RecipeSort = "newest" | "popular" | "views";

const RECIPE_SELECT = `
  *,
  profiles (username, avatar_url)
`;

export async function getPublishedRecipes(options?: {
  sort?: RecipeSort;
  limit?: number;
  categorySlug?: string;
  difficulty?: string;
  maxCookTime?: number;
}) {
  const supabase = await createClient();
  const sort = options?.sort ?? "newest";
  const limit = options?.limit ?? 12;

  let query = supabase
    .from("recipes")
    .select(RECIPE_SELECT)
    .eq("published", true);

  if (options?.difficulty) {
    query = query.eq("difficulty", options.difficulty);
  }
  if (options?.maxCookTime) {
    query = query.lte("cook_time", options.maxCookTime);
  }

  if (options?.categorySlug) {
    const { data: category } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", options.categorySlug)
      .single();
    if (category) {
      const { data: links } = await supabase
        .from("recipe_categories")
        .select("recipe_id")
        .eq("category_id", category.id);
      const ids = links?.map((l) => l.recipe_id) ?? [];
      if (ids.length === 0) return [];
      query = query.in("id", ids);
    } else {
      return [];
    }
  }

  if (sort === "views") {
    query = query.order("views", { ascending: false });
  } else if (sort === "popular") {
    query = query.order("views", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query.limit(limit);
  if (error) {
    console.error("getPublishedRecipes:", error.message);
    return [];
  }
  return (data ?? []) as RecipeWithAuthor[];
}

export async function getRecipeBySlug(slug: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("recipes")
    .select(RECIPE_SELECT)
    .eq("slug", slug)
    .single();

  if (error || !data) return null;
  return data as RecipeWithAuthor;
}

export async function searchRecipes(q: string, filters?: {
  difficulty?: string;
  categorySlug?: string;
}) {
  const supabase = await createClient();
  const term = q.trim();
  if (!term) return getPublishedRecipes({ sort: "newest", limit: 24 });

  let query = supabase
    .from("recipes")
    .select(RECIPE_SELECT)
    .eq("published", true)
    .or(`title.ilike.%${term}%,description.ilike.%${term}%`)
    .order("created_at", { ascending: false })
    .limit(24);

  if (filters?.difficulty) {
    query = query.eq("difficulty", filters.difficulty);
  }

  const { data, error } = await query;
  if (error) {
    console.error("searchRecipes:", error.message);
    return [];
  }
  return (data ?? []) as RecipeWithAuthor[];
}

export async function getUserRecipes(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("recipes")
    .select(RECIPE_SELECT)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data ?? []) as RecipeWithAuthor[];
}

export async function getSavedRecipes(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("favorites")
    .select(`recipe_id, recipes (${RECIPE_SELECT})`)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  return (
    data
      ?.map((f) => f.recipes as unknown as RecipeWithAuthor)
      .filter(Boolean) ?? []
  );
}

export async function isRecipeFavorited(userId: string, recipeId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", userId)
    .eq("recipe_id", recipeId)
    .maybeSingle();
  return !!data;
}

export async function getCategories() {
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("*").order("name");
  return data ?? [];
}

export async function getProfileByUsername(username: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();
  return data;
}
