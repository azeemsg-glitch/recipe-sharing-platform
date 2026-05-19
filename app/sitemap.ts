import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/explore`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/search`, changeFrequency: "weekly", priority: 0.7 },
  ];

  try {
    const supabase = await createClient();
    const { data: recipes } = await supabase
      .from("recipes")
      .select("slug, updated_at")
      .eq("published", true);

    const recipeRoutes =
      recipes?.map((r) => ({
        url: `${base}/recipe/${r.slug}`,
        lastModified: r.updated_at,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })) ?? [];

    return [...staticRoutes, ...recipeRoutes];
  } catch {
    return staticRoutes;
  }
}
