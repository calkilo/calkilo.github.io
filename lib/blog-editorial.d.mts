export function applyBlogEditorial<T extends { slug: string; content?: string | null; excerpt?: string; updated_at?: string | null; published_at?: string | null }>(post: T, language: string): T
