const assert = require('node:assert/strict')
const fs = require('node:fs')
const { chromium } = require('/Users/mohammad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const base = 'http://127.0.0.1:8081'
const output = 'reports/mobile-seo-2026-11-29'
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const result = { pages: [], redirects: [], errors: [] }
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
  await context.route(/googletagmanager|google-analytics/, route => route.abort())
  const page = await context.newPage()
  page.on('pageerror', error => result.errors.push(error.message))
  const routes = ['/', '/fa/', '/fa/photo-calorie-calculator/', '/fa/ai-calorie-tracker/', '/fa/macro-tracker/', '/it/photo-calorie-calculator/', '/it/ai-calorie-tracker/', '/photo-calorie-calculator/', '/ai-calorie-tracker/', '/macro-tracker/', '/faq/']
  for (const route of routes) {
    const response = await page.goto(base + route, { waitUntil: 'networkidle' })
    assert.equal(response.status(), 200, route)
    const state = await page.evaluate(() => ({
      title: document.title, lang: document.documentElement.lang, dir: document.documentElement.dir,
      canonical: document.querySelector('link[rel=canonical]')?.href,
      h1: document.querySelectorAll('h1').length,
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      broken: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src),
      fonts: [...document.fonts].filter(f => f.status === 'loaded').map(f => ({ family: f.family, status: f.status })),
    }))
    assert.equal(state.canonical, 'https://calkilo.com' + route)
    assert.equal(state.h1, 1, route)
    assert.equal(state.overflow, false, route)
    assert.deepEqual(state.broken, [], route)
    result.pages.push({ route, ...state })
    if (route === '/fa/' || route === '/fa/photo-calorie-calculator/') {
      await page.screenshot({ path: `${output}/${route === '/fa/' ? 'home' : 'photo'}-mobile.png` })
    }
  }
  // Props, title, direction and canonical must all change during client navigation.
  await page.goto(base + '/fa/photo-calorie-calculator/')
  for (const language of ['it', 'en', 'fa']) {
    await page.locator('header select').selectOption(language)
    const path = language === 'en' ? '/photo-calorie-calculator/' : `/${language}/photo-calorie-calculator/`
    await page.waitForURL(base + path)
    await page.waitForFunction(lang => document.documentElement.lang === lang, language)
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://calkilo.com' + path)
    assert.equal(await page.locator('html').getAttribute('dir'), language === 'fa' ? 'rtl' : 'ltr')
  }
  await page.locator('.lp-static-hero a[href="/fa/#online-calorie-counter"]').click()
  await page.waitForURL(base + '/fa/#online-calorie-counter')
  await page.locator('#hub-grams').fill('۲۰۰')
  assert.match(await page.locator('#hub-result').innerText(), /۲۶۰/)
  await page.locator('#hub-grams').fill('-1')
  assert.match(await page.locator('#hub-result').innerText(), /بیشتر از صفر/)
  for (const [from, to] of Object.entries(JSON.parse(fs.readFileSync('data/seo-redirects.json')))) {
    const response = await context.request.get(base + from, { maxRedirects: 0 })
    assert.equal(response.status(), 301, from)
    assert.equal(response.headers().location, to, from)
    assert.equal((await context.request.get(base + to)).status(), 200, to)
    result.redirects.push({ from, to })
  }
  const noJs = await browser.newContext({ javaScriptEnabled: false })
  const staticPage = await noJs.newPage()
  for (const route of ['/fa/', '/fa/photo-calorie-calculator/', '/it/photo-calorie-calculator/']) {
    await staticPage.goto(base + route)
    assert(await staticPage.locator('h1').isVisible())
    assert((await staticPage.locator('main').innerText()).length > 1000)
  }
  assert.deepEqual(result.errors, [])
  await browser.close()
  fs.writeFileSync(`${output}/browser.json`, JSON.stringify(result, null, 2))
  console.log('Passed: 11 routes, language switching, calculator, no-JS content, and 10 permanent redirects.')
})().catch(error => { console.error(error); process.exitCode = 1 })
