import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
const corrections = JSON.parse(readFileSync(`${process.cwd()}/data/blog-editorial-fa.json`, 'utf8'))
// Build-only overlay: keep API identity/topic keys and the user's raw manifest intact.
// API content changes require a fresh editorial review, never silently overwrite them.
export function applyBlogEditorial(post, language) {
  const correction = language === 'fa' ? corrections[post.slug] : null
  if (!correction) return post
  const digest = createHash('sha256').update(post.content || '').digest('hex')
  if (digest !== correction.sourceContentSha256) throw new Error(`Editorial source changed: fa/${post.slug}. Review data/blog-editorial-fa.json before building.`)
  return { ...post, ...(correction.title ? { title: correction.title } : {}), content: correction.content, excerpt: correction.excerpt,
    updated_at: new Date(Math.max(Date.parse(post.updated_at || post.published_at || '') || 0, Date.parse(correction.reviewedAt))).toISOString() }
}
