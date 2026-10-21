import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { applyBlogEditorial } from '../lib/blog-editorial.mjs'
const manifest = JSON.parse(readFileSync(new URL('../data/blog-manifest.json', import.meta.url)))
test('Persian editorial layer retains translation identity, source snapshot, and stable meaningful date', () => {
 for (const post of manifest.languages.fa.posts) {
  const before = structuredClone(post)
  const edited = applyBlogEditorial(post, 'fa')
  assert.deepEqual(post, before)
  assert.equal(edited.topic, post.topic)
  assert.equal(edited.slug, post.slug)
  assert.match(edited.content, /\]\(https:\/\//)
  assert.deepEqual(applyBlogEditorial(post, 'fa'), edited)
  assert.equal(applyBlogEditorial(post, 'en'), post)
  assert.throws(() => applyBlogEditorial({...post, content: post.content + ' revised'}, 'fa'), /Editorial source changed/)
 }
})
