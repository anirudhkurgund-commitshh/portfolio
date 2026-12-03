/**
 * Tiny className combiner (no external deps). Filters falsy values and joins
 * with spaces. Enough for the scaffold; Phase 3 may swap in clsx/tailwind-merge
 * if conditional merge semantics are needed.
 */
export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}
