import Link from "next/link";
import { ChefHat, Search, Plus, User } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/actions/auth";

export async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let username: string | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .single();
    username = profile?.username ?? null;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/90 backdrop-blur dark:border-stone-800 dark:bg-stone-950/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-stone-900 dark:text-stone-50">
          <ChefHat className="h-7 w-7 text-orange-600" />
          <span className="hidden sm:inline">CookShare</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/explore"
            className="rounded-lg px-3 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            Explore
          </Link>
          <Link
            href="/search"
            className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </Link>

          {user ? (
            <>
              <Link href="/dashboard/recipes/new">
                <Button size="sm" className="hidden sm:inline-flex">
                  <Plus className="h-4 w-4" />
                  New recipe
                </Button>
              </Link>
              <Link
                href="/dashboard"
                className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                aria-label="Dashboard"
              >
                <User className="h-5 w-5" />
              </Link>
              {username && (
                <Link
                  href={`/profile/${username}`}
                  className="hidden text-sm font-medium text-stone-600 hover:text-orange-600 sm:inline dark:text-stone-300"
                >
                  @{username}
                </Link>
              )}
              <form action={signOut}>
                <Button type="submit" variant="ghost" size="sm">
                  Sign out
                </Button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">Sign up</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
