import { z } from "zod";

const ingredientSchema = z.object({
  name: z.string().min(1, "Ingredient name required"),
  quantity: z.string().optional(),
  unit: z.string().optional(),
});

export const recipeSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().max(2000).optional(),
  ingredients: z.array(ingredientSchema).min(1, "Add at least one ingredient"),
  instructions: z
    .array(z.string().min(1, "Step cannot be empty"))
    .min(1, "Add at least one step"),
  prep_time: z.coerce.number().int().min(0).optional().nullable(),
  cook_time: z.coerce.number().int().min(0).optional().nullable(),
  servings: z.coerce.number().int().min(1).optional().nullable(),
  difficulty: z.enum(["easy", "medium", "hard"]).optional().nullable(),
  published: z.boolean().default(false),
  category_ids: z.array(z.string()).optional(),
});

export type RecipeInput = z.infer<typeof recipeSchema>;
