export type Difficulty = "easy" | "medium" | "hard";

export type Ingredient = {
  name: string;
  quantity?: string;
  unit?: string;
};

export type Profile = {
  id: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
};

export type Recipe = {
  id: string;
  user_id: string;
  title: string;
  slug: string;
  description: string | null;
  ingredients: Ingredient[];
  instructions: string[];
  prep_time: number | null;
  cook_time: number | null;
  servings: number | null;
  difficulty: Difficulty | null;
  image_url: string | null;
  published: boolean;
  views: number;
  created_at: string;
  updated_at: string;
};

export type RecipeWithAuthor = Recipe & {
  profiles: Pick<Profile, "username" | "avatar_url"> | null;
  favorite_count?: number;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
};

export type Favorite = {
  id: string;
  user_id: string;
  recipe_id: string;
  created_at: string;
};
