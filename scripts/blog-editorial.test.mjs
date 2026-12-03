import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { applyBlogEditorial } from '../lib/blog-editorial.mjs'

const manifest = JSON.parse(readFileSync(new URL('../data/blog-manifest.json', import.meta.url)))
const corrections = JSON.parse(readFileSync(new URL('../data/blog-editorial-fa.json', import.meta.url)))

test('Persian editorial layer retains translation identity, source snapshot, and stable meaningful date', () => {
  let matchedOverrides = 0
  for (const post of manifest.languages.fa.posts) {
    const before = structuredClone(post)
    const edited = applyBlogEditorial(post, 'fa')
    assert.deepEqual(post, before)
    assert.equal(edited.topic, post.topic)
    assert.equal(edited.slug, post.slug)
    assert.deepEqual(applyBlogEditorial(post, 'fa'), edited)
    assert.equal(applyBlogEditorial(post, 'en'), post)

    if (corrections[post.slug]) {
      matchedOverrides += 1
      assert.match(edited.content, /\]\(https:\/\//)
      assert.throws(() => applyBlogEditorial({ ...post, content: `${post.content} revised` }, 'fa'), /Editorial source changed/)
    } else {
      assert.equal(edited, post)
    }
  }
  assert.equal(matchedOverrides, Object.keys(corrections).length)
})
