// lib/communities/slug.ts
const RESERVED = new Set([
  "new", "settings", "login", "signup", "api", "admin",
  "c", "about", "help", "explore",
]);

export function normalizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function validateSlug(slug: string): string | null {
  if (slug.length < 3) return "Address must be at least 3 characters.";
  if (slug.length > 40) return "Address must be 40 characters or fewer.";
  if (RESERVED.has(slug)) return "That address is reserved.";
  return null;
}
