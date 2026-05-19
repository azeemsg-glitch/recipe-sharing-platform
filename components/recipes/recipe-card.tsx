import Image from "next/image";
import Link from "next/link";
import { Clock, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatMinutes } from "@/lib/utils";
import type { RecipeWithAuthor } from "@/types/database";

export function RecipeCard({ recipe }: { recipe: RecipeWithAuthor }) {
  const totalTime = (recipe.prep_time ?? 0) + (recipe.cook_time ?? 0);
  const author = recipe.profiles?.username ?? "chef";

  return (
    <Link href={`/recipe/${recipe.slug}`} className="group block">
      <Card className="overflow-hidden transition-shadow hover:shadow-md">
        <div className="relative aspect-[4/3] bg-stone-100 dark:bg-stone-800">
          {recipe.image_url ? (
            <Image
              src={recipe.image_url}
              alt={recipe.title}
              fill
              className="object-cover transition-transform group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-stone-400">
              No image
            </div>
          )}
          {recipe.difficulty && (
            <Badge className="absolute left-3 top-3 capitalize">
              {recipe.difficulty}
            </Badge>
          )}
        </div>
        <CardContent className="space-y-2 p-4">
          <h3 className="line-clamp-2 font-semibold text-stone-900 group-hover:text-orange-600 dark:text-stone-50">
            {recipe.title}
          </h3>
          <p className="text-sm text-stone-500">by @{author}</p>
          <span className="flex items-center gap-3 text-xs text-stone-500">
            {totalTime > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {formatMinutes(totalTime)}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {recipe.views}
            </span>
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
