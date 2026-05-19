"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/slug";
import { recipeSchema } from "@/lib/validations/recipe";

export type RecipeActionState = { error?: string };

async function uniqueSlug(base: string, excludeId?: string) {
  const supabase = await createClient();
  let slug = slugify(base);
  let suffix = 0;
  while (true) {
    const candidate = suffix ? `${slug}-${suffix}` : slug;
    let query = supabase.from("recipes").select("id").eq("slug", candidate);
    if (excludeId) query = query.neq("id", excludeId);
    const { data } = await query.maybeSingle();
    if (!data) return candidate;
    suffix += 1;
  }
}

export async function createRecipe(
  _prev: RecipeActionState,
  formData: FormData,
): Promise<RecipeActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in." };

  const ingredients = JSON.parse(
    (formData.get("ingredients") as string) || "[]",
  );
  const instructions = JSON.parse(
    (formData.get("instructions") as string) || "[]",
  );
  const categoryIds = JSON.parse(
    (formData.get("category_ids") as string) || "[]",
  );

  const parsed = recipeSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    ingredients,
    instructions,
    prep_time: formData.get("prep_time") || null,
    cook_time: formData.get("cook_time") || null,
    servings: formData.get("servings") || null,
    difficulty: formData.get("difficulty") || null,
    published: formData.get("published") === "true",
    category_ids: categoryIds,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid recipe" };
  }

  const slug = await uniqueSlug(parsed.data.title);
  let imageUrl: string | null = (formData.get("image_url") as string) || null;

  const imageFile = formData.get("image") as File | null;
  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split(".").pop() ?? "jpg";
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("recipe-images")
      .upload(path, imageFile, { upsert: true });
    if (uploadError) return { error: uploadError.message };
    const { data: urlData } = supabase.storage
      .from("recipe-images")
      .getPublicUrl(path);
    imageUrl = urlData.publicUrl;
  }

  const { data: recipe, error } = await supabase
    .from("recipes")
    .insert({
      user_id: user.id,
      title: parsed.data.title,
      slug,
      description: parsed.data.description ?? null,
      ingredients: parsed.data.ingredients,
      instructions: parsed.data.instructions,
      prep_time: parsed.data.prep_time ?? null,
      cook_time: parsed.data.cook_time ?? null,
      servings: parsed.data.servings ?? null,
      difficulty: parsed.data.difficulty ?? null,
      image_url: imageUrl,
      published: parsed.data.published,
    })
    .select("id, slug")
    .single();

  if (error || !recipe) return { error: error?.message ?? "Failed to create" };

  if (categoryIds.length > 0) {
    await supabase.from("recipe_categories").insert(
      categoryIds.map((categoryId: string) => ({
        recipe_id: recipe.id,
        category_id: categoryId,
      })),
    );
  }

  revalidatePath("/");
  redirect(`/recipe/${recipe.slug}`);
}

export async function updateRecipe(
  recipeId: string,
  _prev: RecipeActionState,
  formData: FormData,
): Promise<RecipeActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in." };

  const ingredients = JSON.parse(
    (formData.get("ingredients") as string) || "[]",
  );
  const instructions = JSON.parse(
    (formData.get("instructions") as string) || "[]",
  );
  const categoryIds = JSON.parse(
    (formData.get("category_ids") as string) || "[]",
  );

  const parsed = recipeSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    ingredients,
    instructions,
    prep_time: formData.get("prep_time") || null,
    cook_time: formData.get("cook_time") || null,
    servings: formData.get("servings") || null,
    difficulty: formData.get("difficulty") || null,
    published: formData.get("published") === "true",
    category_ids: categoryIds,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid recipe" };
  }

  const { data: existing } = await supabase
    .from("recipes")
    .select("slug, user_id, image_url")
    .eq("id", recipeId)
    .single();

  if (!existing || existing.user_id !== user.id) {
    return { error: "Recipe not found." };
  }

  let imageUrl = existing.image_url;
  const imageFile = formData.get("image") as File | null;
  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split(".").pop() ?? "jpg";
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("recipe-images")
      .upload(path, imageFile, { upsert: true });
    if (uploadError) return { error: uploadError.message };
    const { data: urlData } = supabase.storage
      .from("recipe-images")
      .getPublicUrl(path);
    imageUrl = urlData.publicUrl;
  }

  const slug =
    slugify(parsed.data.title) === existing.slug
      ? existing.slug
      : await uniqueSlug(parsed.data.title, recipeId);

  const { error } = await supabase
    .from("recipes")
    .update({
      title: parsed.data.title,
      slug,
      description: parsed.data.description ?? null,
      ingredients: parsed.data.ingredients,
      instructions: parsed.data.instructions,
      prep_time: parsed.data.prep_time ?? null,
      cook_time: parsed.data.cook_time ?? null,
      servings: parsed.data.servings ?? null,
      difficulty: parsed.data.difficulty ?? null,
      image_url: imageUrl,
      published: parsed.data.published,
    })
    .eq("id", recipeId);

  if (error) return { error: error.message };

  await supabase.from("recipe_categories").delete().eq("recipe_id", recipeId);
  if (categoryIds.length > 0) {
    await supabase.from("recipe_categories").insert(
      categoryIds.map((categoryId: string) => ({
        recipe_id: recipeId,
        category_id: categoryId,
      })),
    );
  }

  revalidatePath(`/recipe/${slug}`);
  redirect(`/recipe/${slug}`);
}

export async function setRecipePublished(formData: FormData) {
  const recipeId = formData.get("recipeId") as string;
  const published = formData.get("published") === "true";
  if (!recipeId) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: recipe } = await supabase
    .from("recipes")
    .select("slug")
    .eq("id", recipeId)
    .eq("user_id", user.id)
    .single();

  if (!recipe) return;

  await supabase
    .from("recipes")
    .update({ published })
    .eq("id", recipeId)
    .eq("user_id", user.id);

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/dashboard/recipes");
  if (published) revalidatePath(`/recipe/${recipe.slug}`);
  redirect("/dashboard/recipes");
}

export async function deleteRecipe(formData: FormData) {
  const recipeId = formData.get("recipeId") as string;
  if (!recipeId) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase.from("recipes").delete().eq("id", recipeId).eq("user_id", user.id);
  revalidatePath("/dashboard");
  redirect("/dashboard/recipes");
}

export async function incrementViews(recipeId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("recipes")
    .select("views")
    .eq("id", recipeId)
    .single();
  if (!data) return;
  await supabase
    .from("recipes")
    .update({ views: (data.views ?? 0) + 1 })
    .eq("id", recipeId);
}
