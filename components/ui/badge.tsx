import { cn } from "@/lib/utils";

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "secondary" | "outline";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variant === "default" && "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200",
        variant === "secondary" && "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
        variant === "outline" && "border border-stone-300 text-stone-600 dark:border-stone-600",
        className,
      )}
      {...props}
    />
  );
}
