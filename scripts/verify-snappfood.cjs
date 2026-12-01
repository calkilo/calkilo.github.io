// Serve out/ first; supply CALKILO_QA_RUNTIME as in the other browser checks.
const assert = require('node:assert/strict')
const { createRequire } = require('node:module')
const { chromium } = createRequire(process.env.CALKILO_QA_RUNTIME + '/package.json')('playwright')
const fixture = require('./fixtures/snappfood-analysis.json')
const base = process.env.CALKILO_QA_URL || 'http://localhost:4173'
const publicEndpoint = 'https://api.calkilo.com/public/snappfood-analyze/'
const legacyEndpoint = 'https://api.calkilo.com/food-page-analyze/'
const url = fixture.source_page.url

async function check(browser) {
  const page = await browser.newPage()
  const requests = []
  let status = 200
  let payload = {
    ...fixture,
    cached: false,
    source_page: {
      ...fixture.source_page,
      selected_variation_id: '36999942',
      available_variations: [
        { id: '123', title: 'جوجه مخصوص ۵ سیخ (ران)' },
        { id: '36999942', title: 'جوجه مخصوص ۱۰ سیخ (ران)' },
      ],
    },
  }
  delete payload.coins_charged
  delete payload.coin_balance

  await page.route(publicEndpoint, async route => {
    requests.push({ endpoint: publicEndpoint, body: route.request().postDataJSON(), headers: route.request().headers() })
    await new Promise(resolve => setTimeout(resolve, 80))
    if (!status) return route.abort()
    await route.fulfill({ status, json: payload })
  })
  await page.route(legacyEndpoint, async route => {
    requests.push({ endpoint: legacyEndpoint, body: route.request().postDataJSON(), headers: route.request().headers() })
    await new Promise(resolve => setTimeout(resolve, 80))
    if (!status) return route.abort()
    await route.fulfill({ status, json: fixture })
  })

  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 850 })
    await page.goto(base + '/fa/snappfood-nutrition-calculator/', { waitUntil: 'domcontentloaded' })
    await page.getByRole('heading', { name: 'محاسبه کالری غذای اسنپ‌فود' }).waitFor()
    const example = page.getByRole('region', { name: 'نمونه تحلیل' })
    assert.match(await example.innerText(), /۱۲۰۰ کیلوکالری/)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await page.getByRole('button', { name: /لینک نمونه/ }).click()
    assert.equal(await page.getByLabel(/لینک غذای اسنپ‌فود/).inputValue(), url)
  }

  // Anonymous submission works directly without login and prevents double submit
  await page.locator('form').evaluate(form => { form.requestSubmit(); form.requestSubmit() })
  const result = page.getByRole('region', { name: 'نتیجه تحلیل شما' })
  await result.waitFor()
  assert.equal(requests.length, 1)
  assert.equal(requests[0].endpoint, publicEndpoint)
  assert.deepEqual(requests[0].body, { url, language: 'fa' })

  const content = await result.innerText()
  for (const text of ['۱۲۰۰ کیلوکالری', '۱۰۰ گرم', '۲۰ گرم', '۷۰ گرم', '۱ پرس', '۱۱۰۰ کیلوکالری', '۱۲۰۰ میلی‌گرم']) {
    assert.ok(content.includes(text), text)
  }
  assert.doesNotMatch(content, /۱۵۰|۳۵۹۷۰۰۰|localhost/)

  // Portion multiplier scales live & basket totals accumulate
  await result.getByRole('button', { name: '۰٫۵×' }).click()
  assert.match(await result.innerText(), /۶۰۰ کیلوکالری/)
  await result.getByRole('button', { name: /افزودن به سبد/ }).click()
  const basket = page.getByRole('region', { name: 'سبد کالری سفارش اسنپ‌فود' })
  await basket.waitFor()
  assert.match(await basket.innerText(), /۶۰۰ کیلوکالری/)

  // Variation switcher requests the selected product_id
  await result.getByRole('button', { name: 'جوجه مخصوص ۵ سیخ (ران)' }).click()
  await page.waitForTimeout(200)
  assert.equal(requests.at(-1).body.product_id, '123')

  // Error states do not leak provider details
  const submit = page.getByRole('button', { name: 'محاسبه کالری و ارزش غذایی' })
  for (const [code, expected] of [[400, 'پیدا نشد'], [429, 'سقف درخواست'], [504, 'زمان پاسخ'], [502, 'ممکن نشد'], [0, 'ارتباط']]) {
    status = code
    payload = { status: 'error', detail: 'private provider details' }
    await submit.click()
    const alert = page.getByRole('alert').filter({ hasText: expected })
    await alert.waitFor()
    assert.doesNotMatch(await alert.innerText(), /private/)
  }

  console.log('Passed: public mobile/desktop Snappfood calculator, anonymous analysis, portion scaling, basket totals, variation switching, and error states.')
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try { await check(browser) } finally { await browser.close() }
})().catch(e => { console.error(e); process.exitCode = 1 })
