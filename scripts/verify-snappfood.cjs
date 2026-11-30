// Serve out/ first; supply CALKILO_QA_RUNTIME as in the other browser checks.
const assert = require('node:assert/strict')
const { createRequire } = require('node:module')
const { chromium } = createRequire(process.env.CALKILO_QA_RUNTIME + '/package.json')('playwright')
const fixture = require('./fixtures/snappfood-analysis.json')
const base = process.env.CALKILO_QA_URL || 'http://localhost:4173'
const endpoint = 'https://api.calkilo.com/food-page-analyze/'
const url = fixture.source_page.url

async function check(browser) {
  const page = await browser.newPage()
  const requests = []
  let status = 200, payload = fixture
  await page.route(endpoint, async route => {
    requests.push({ body: route.request().postDataJSON(), headers: route.request().headers() })
    await new Promise(resolve => setTimeout(resolve, 100))
    if (!status) return route.abort()
    await route.fulfill({ status, json: payload })
  })
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 850 })
    await page.goto(base + '/fa/snappfood-nutrition-calculator/', { waitUntil: 'domcontentloaded' })
    await page.getByRole('heading', { name: 'محاسبه کالری غذای اسنپ‌فود' }).waitFor()
    const example = page.getByRole('region', { name: 'نمونه تحلیل' })
    assert.match(await example.innerText(), /۱۲۰۰ کیلوکالری/)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await page.getByRole('button', {name:'استفاده از لینک نمونه'}).click()
    assert.equal(await page.getByLabel('لینک غذای اسنپ‌فود').inputValue(), url)
  }
  const submit = page.getByRole('button', {name:'محاسبه ارزش غذایی'})
  await submit.click()
  await page.getByRole('alert').filter({hasText:'حساب فعال'}).waitFor()
  assert.equal(requests.length, 0)
  await page.evaluate(() => sessionStorage.setItem('access_token', 'fixture.access.token'))
  await page.locator('form').evaluate(form => { form.requestSubmit(); form.requestSubmit() })
  const result = page.getByRole('region', { name: 'نتیجه تحلیل شما' })
  await result.waitFor()
  assert.equal(requests.length, 1)
  assert.deepEqual(requests[0].body, { url, save_meal:false })
  assert.equal(requests[0].headers.authorization, 'Bearer fixture.access.token')
  const content = await result.innerText()
  for (const text of ['۱۲۰۰ کیلوکالری','۱۰۰ گرم','۲۰ گرم','۷۰ گرم','۱ پرس','۱۱۰۰ کیلوکالری','۱۲۰۰ میلی‌گرم','سکه مصرف‌شده: ۳',fixture.source_page.description]) assert.ok(content.includes(text),text)
  assert.doesNotMatch(content,/۱۵۰|۳۵۹۷۰۰۰|localhost/)
  assert.equal(await result.locator('img').getAttribute('src'),fixture.source_page.image_url)
  const encoded = new URL(url).href
  await page.getByLabel('لینک غذای اسنپ‌فود').fill(encoded)
  assert.equal(await result.count(),0)
  payload = {status:'success', source_page:{title:'غذای دیگر'},quantity:2,unit:'عدد',summary:{protein:'0/150'},nutrition_facts:[{name:'نمک',value:'کم'}], coins_charged:0}
  await submit.click()
  await result.waitFor()
  const other = await result.innerText()
  for (const text of ['غذای دیگر','۰ گرم','۲ عدد','نمک · کم','سکه مصرف‌شده: ۰']) assert.ok(other.includes(text))
  assert.doesNotMatch(other,/۱۲۰۰|کیلوکالری/)
  assert.equal(requests.at(-1).body.url, encoded)
  for (const [code, expected] of [[400,'پیدا نشد'],[401,'حساب فعال'],[403,'حساب فعال'],[402,'کافی نیست'],[429,'زیاد است'],[504,'ممکن نشد'],[200,'ممکن نشد'],[0,'ارتباط']]) {
    status = code
    payload = {status:'error',detail:'private provider details'}
    await submit.click()
    const alert = page.getByRole('alert').filter({hasText:expected})
    await alert.waitFor()
    assert.doesNotMatch(await alert.innerText(),/private/)
    assert.equal(await result.count(),0)
  }
  status = 200; payload = fixture
  await page.evaluate(() => sessionStorage.clear())
  for (const [path, auth] of [['/uber-eats-nutrition-calculator/',false],['/food-page-analyze/',true]]) {
    await page.goto(base + path, {waitUntil:'domcontentloaded'})
    await page.locator('input[type=url]').fill('https://www.ubereats.com/store/example')
    if (auth) {
      await page.getByRole('button',{name:'Analyze',exact:true}).click()
      await page.getByText('Authentication required',{exact:true}).waitFor()
      await page.evaluate(() => sessionStorage.setItem('access_token','fixture.access.token'))
    }
    await page.getByRole('button',{name:'Analyze',exact:true}).click()
    await page.getByText('1200 kcal',{exact:true}).first().waitFor()
    assert.equal(requests.at(-1).body.save_meal, auth)
  }
  console.log('Passed: public mobile/desktop example, signed-out gate, exact requests, double submit, success/error states and both English calculators.')
}
;(async () => {
  const browser = await chromium.launch({channel:'chrome'})
  try { await check(browser) } finally { await browser.close() }
})().catch(e => { console.error(e); process.exitCode = 1 })
