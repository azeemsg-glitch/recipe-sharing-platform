"use client";

import { useState } from "react";
import { useActionState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { createRecipe, updateRecipe, type RecipeActionState } from "@/app/actions/recipes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Category, Ingredient, Recipe } from "@/types/database";

type Props = {
  categories: Category[];
  recipe?: Recipe;
  categoryIds?: string[];
};

export function RecipeForm({ categories, recipe, categoryIds = [] }: Props) {
  const action = recipe
    ? updateRecipe.bind(null, recipe.id)
    : createRecipe;
  const [state, formAction] = useActionState<RecipeActionState, FormData>(
    action,
    {},
  );

  const [ingredients, setIngredients] = useState<Ingredient[]>(
    recipe?.ingredients?.length
      ? recipe.ingredients
      : [{ name: "", quantity: "", unit: "" }],
  );
  const [instructions, setInstructions] = useState<string[]>(
    recipe?.instructions?.length ? recipe.instructions : [""],
  );
  const [selectedCategories, setSelectedCategories] =
    useState<string[]>(categoryIds);

  function toggleCategory(id: string) {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  }

  return (
    <form action={formAction} className="space-y-8" encType="multipart/form-data">
      {state.error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
          {state.error}
        </p>
      )}

      <input type="hidden" name="ingredients" value={JSON.stringify(ingredients)} />
      <input type="hidden" name="instructions" value={JSON.stringify(instructions)} />
      <input
        type="hidden"
        name="category_ids"
        value={JSON.stringify(selectedCategories)}
      />

      <section className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            name="title"
            required
            defaultValue={recipe?.title}
            placeholder="Grandma's lasagna"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            rows={3}
            defaultValue={recipe?.description ?? ""}
            placeholder="What makes this recipe special?"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="image">Cover image</Label>
          <Input id="image" name="image" type="file" accept="image/*" />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="prep_time">Prep (min)</Label>
          <Input
            id="prep_time"
            name="prep_time"
            type="number"
            min={0}
            defaultValue={recipe?.prep_time ?? ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cook_time">Cook (min)</Label>
          <Input
            id="cook_time"
            name="cook_time"
            type="number"
            min={0}
            defaultValue={recipe?.cook_time ?? ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="servings">Servings</Label>
          <Input
            id="servings"
            name="servings"
            type="number"
            min={1}
            defaultValue={recipe?.servings ?? ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="difficulty">Difficulty</Label>
          <select
            id="difficulty"
            name="difficulty"
            defaultValue={recipe?.difficulty ?? ""}
            className="flex h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm dark:border-stone-600 dark:bg-stone-950"
          >
            <option value="">Select</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </section>

      <section className="space-y-3">
        <Label>Categories</Label>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => toggleCategory(cat.id)}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                selectedCategories.includes(cat.id)
                  ? "border-orange-600 bg-orange-50 text-orange-800 dark:bg-orange-950/50"
                  : "border-stone-300 text-stone-600 dark:border-stone-600"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Ingredients</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setIngredients([...ingredients, { name: "", quantity: "", unit: "" }])
            }
          >
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>
        {ingredients.map((ing, i) => (
          <div key={i} className="flex flex-wrap gap-2">
            <Input
              placeholder="Name"
              value={ing.name}
              onChange={(e) => {
                const next = [...ingredients];
                next[i] = { ...next[i], name: e.target.value };
                setIngredients(next);
              }}
              className="min-w-[140px] flex-1"
            />
            <Input
              placeholder="Qty"
              value={ing.quantity ?? ""}
              onChange={(e) => {
                const next = [...ingredients];
                next[i] = { ...next[i], quantity: e.target.value };
                setIngredients(next);
              }}
              className="w-24"
            />
            <Input
              placeholder="Unit"
              value={ing.unit ?? ""}
              onChange={(e) => {
                const next = [...ingredients];
                next[i] = { ...next[i], unit: e.target.value };
                setIngredients(next);
              }}
              className="w-24"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() =>
                setIngredients(ingredients.filter((_, j) => j !== i))
              }
              disabled={ingredients.length <= 1}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Instructions</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setInstructions([...instructions, ""])}
          >
            <Plus className="h-4 w-4" /> Add step
          </Button>
        </div>
        {instructions.map((step, i) => (
          <div key={i} className="flex gap-2">
            <span className="mt-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-100 text-sm font-semibold text-orange-800 dark:bg-orange-900/40">
              {i + 1}
            </span>
            <Textarea
              value={step}
              onChange={(e) => {
                const next = [...instructions];
                next[i] = e.target.value;
                setInstructions(next);
              }}
              rows={2}
              placeholder={`Step ${i + 1}`}
              className="flex-1"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() =>
                setInstructions(instructions.filter((_, j) => j !== i))
              }
              disabled={instructions.length <= 1}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </section>

      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          name="published"
          value="false"
          variant="outline"
          size="lg"
        >
          Save draft
        </Button>
        <Button type="submit" name="published" value="true" size="lg">
          Publish
        </Button>
      </div>
    </form>
  );
}
