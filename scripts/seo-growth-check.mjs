import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const baseArgIndex = process.argv.indexOf('--base')
const baseUrl = (baseArgIndex !== -1 && process.argv[baseArgIndex + 1] ? process.argv[baseArgIndex + 1] : 'https://calkilo.com').replace(/\/+$/u, '')

const endpoints = [
  { path: '/', type: 'html' },
  { path: '/fa/', type: 'html' },
  { path: '/tools/', type: 'html' },
  { path: '/fa/tools/', type: 'html' },
  { path: '/quiz/', type: 'html' },
  { path: '/fa/quiz/', type: 'html' },
  { path: '/fasting-calculator/', type: 'html' },
  { path: '/fa/fasting-calculator/', type: 'html' },
  { path: '/food-swap/', type: 'html' },
  { path: '/fa/food-swap/', type: 'html' },
  { path: '/plate-demo/', type: 'html' },
  { path: '/fa/plate-demo/', type: 'html' },
  { path: '/calkilo-vs-cal-ai/', type: 'html' },
  { path: '/fa/calkilo-vs-karafs/', type: 'html' },
  { path: '/fa/calkilo-vs-mankan/', type: 'html' },
  { path: '/calorie-calculator/', type: 'html' },
  { path: '/fa/calorie-calculator/', type: 'html' },
  { path: '/macro-calculator/', type: 'html' },
  { path: '/fa/macro-calculator/', type: 'html' },
  { path: '/protein-calculator/', type: 'html' },
  { path: '/fa/protein-calculator/', type: 'html' },
  { path: '/calories-burned-calculator/', type: 'html' },
  { path: '/fa/calories-burned-calculator/', type: 'html' },
  { path: '/compare/', type: 'html' },
  { path: '/fa/compare/', type: 'html' },
  { path: '/calories/', type: 'html' },
  { path: '/calories/banana/', type: 'html' },
  { path: '/calories/chicken-breast/', type: 'html' },
  { path: '/editorial-policy/', type: 'html' },
  { path: '/fa/editorial-policy/', type: 'html' },
  { path: '/fa/calories/', type: 'html' },
  { path: '/fa/snappfood-nutrition-calculator/', type: 'html' },
  { path: '/uber-eats-nutrition-calculator/', type: 'html' },
  { path: '/blog/', type: 'html' },
  { path: '/fa/blog/', type: 'html' },
  { path: '/robots.txt', type: 'text' },
  { path: '/llms.txt', type: 'text' },
  { path: '/sitemap-index.xml', type: 'xml' },
  { path: '/sitemap.xml', type: 'xml' },
  { path: '/blog-sitemap.xml', type: 'xml' },
  { path: '/food-sitemap.xml', type: 'xml' },
  { path: '/rss.xml', type: 'xml' },
  { path: '/fa/rss.xml', type: 'xml' },
]

const results = []
for (const entry of endpoints) {
  const url = `${baseUrl}${entry.path}`
  const start = Date.now()
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'CalkiloSEOGrowthMonitor/1.0' },
      signal: AbortSignal.timeout(15_000),
    })
    const body = await response.text()
    const ttfbMs = Date.now() - start
    const canonical = entry.type === 'html' ? body.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)?.[1] || null : null
    const h1Count = entry.type === 'html' ? (body.match(/<h1(?:\s|>)/gi) || []).length : null
    const urlCount = entry.type === 'xml' ? (body.match(/<loc>/g) || body.match(/<item>/g) || []).length : null
    results.push({
      path: entry.path,
      status: response.status,
      ttfbMs,
      cacheControl: response.headers.get('cache-control'),
      cfCacheStatus: response.headers.get('cf-cache-status'),
      canonical,
      h1Count,
      urlCount,
      bytes: body.length,
    })
  } catch (error) {
    results.push({
      path: entry.path,
      status: 0,
      ttfbMs: Date.now() - start,
      error: error instanceof Error ? error.message : String(error),
    })
  }
}

const reportDir = join(root, 'reports')
await mkdir(reportDir, { recursive: true })
const summary = {
  checkedAt: new Date().toISOString(),
  baseUrl,
  total: results.length,
  okCount: results.filter((r) => r.status === 200).length,
  non200: results.filter((r) => r.status !== 200),
  results,
}

await writeFile(join(reportDir, 'seo-growth-health.json'), `${JSON.stringify(summary, null, 2)}\n`, 'utf8')
const mdLines = [
  `# Calkilo SEO Health Report (${summary.checkedAt.slice(0, 10)})`,
  '',
  `- Base URL: ${baseUrl}`,
  `- Passing HTTP 200: ${summary.okCount} / ${summary.total}`,
  '',
  '| Path | Status | TTFB (ms) | CF Cache | H1 / Items |',
  '|---|---:|---:|---|---:|',
  ...results.map((r) => `| \`${r.path}\` | ${r.status} | ${r.ttfbMs} | ${r.cfCacheStatus || '-'} | ${r.h1Count ?? r.urlCount ?? '-'} |`),
  '',
]
await writeFile(join(reportDir, 'seo-growth-health.md'), mdLines.join('\n'), 'utf8')
console.log(`SEO health check finished: ${summary.okCount}/${summary.total} endpoints returned 200 on ${baseUrl}.`)
