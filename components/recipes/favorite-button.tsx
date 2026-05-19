"use client";

import Link from "next/link";
import { useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleFavorite } from "@/app/actions/favorites";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  recipeId,
  slug,
  initialFavorited,
  signedIn,
}: {
  recipeId: string;
  slug: string;
  initialFavorited: boolean;
  signedIn: boolean;
}) {
  const [pending, startTransition] = useTransition();

  if (!signedIn) {
    return (
      <Link href="/login">
        <Button variant="outline" size="sm" type="button">
          Sign in to save
        </Button>
      </Link>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await toggleFavorite(recipeId, slug);
        })
      }
    >
      <Heart
        className={cn(
          "h-4 w-4",
          initialFavorited && "fill-red-500 text-red-500",
        )}
      />
      {initialFavorited ? "Saved" : "Save"}
    </Button>
  );
}
