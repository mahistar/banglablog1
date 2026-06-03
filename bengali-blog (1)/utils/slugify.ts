/**
 * Generates an SEO-friendly URL slug from string text.
 * Heavily customized to correctly support both English and Bengali Unicode characters.
 */
export function slugify(text: string): string {
  if (!text) return '';

  return text
    .toString()
    .toLowerCase()
    .trim()
    // 1. Replace spacing tabs or spaces with a hyphen
    .replace(/\s+/g, '-')
    // 2. Remove punctuation and symbols except letters, numbers, Bengali Unicode (\u0980-\u09FF) and hyphens
    .replace(/[^\w\u0980-\u09FF-]+/g, '')
    // 3. Prevent duplicate adjacent hyphens
    .replace(/--+/g, '-')
    // 4. Strip hyphens from leading and trailing ends
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}
