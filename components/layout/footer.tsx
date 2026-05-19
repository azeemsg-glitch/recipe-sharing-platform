import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-900/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-stone-500">
          © {new Date().getFullYear()} CookShare — Share recipes, inspire cooks.
        </p>
        <div className="flex gap-6 text-sm">
          <Link href="/explore" className="text-stone-600 hover:text-orange-600 dark:text-stone-400">
            Explore
          </Link>
          <Link href="/search" className="text-stone-600 hover:text-orange-600 dark:text-stone-400">
            Search
          </Link>
          <Link href="/dashboard" className="text-stone-600 hover:text-orange-600 dark:text-stone-400">
            Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
