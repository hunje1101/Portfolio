// URL slug for a project: meta.json "slug" if set, else the folder name
// without its sort prefix ("03-offit" → "offit", "09-Green Island" → "green-island").
// Shared by the app (routing) and vite.config.ts (per-project HTML at build).
export function projectSlug(folderKey: string, slug?: string): string {
  if (slug) return slug;
  return folderKey
    .replace(/^_?\d+-/, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}
