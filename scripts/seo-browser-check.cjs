const fs = require('node:fs')
const { createRequire } = require('node:module')
const runtime = createRequire(`${process.env.CALKILO_QA_RUNTIME}/package.json`)
const { chromium } = runtime('playwright')
const base = process.env.CALKILO_QA_URL || 'http://127.0.0.1:8081'
const output = process.env.CALKILO_QA_OUTPUT || 'reports/seo-2026-10-21'
const manifest = JSON.parse(fs.readFileSync('data/blog-manifest.json'))
const foods = [...fs.readFileSync('public/food-sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>new URL(x[1]).pathname)
const routes = ['/', '/fa/', '/fa/photo-calorie-calculator/', '/fa/ai-calorie-tracker/', '/fa/calories/', foods.find(p=>p.includes('171688')), '/fa/calories/ghormeh-sabzi/', '/calorie-calculator/', '/bmi-calculator/', ...manifest.languages.fa.posts.map(p=>`/fa/blog/${p.slug}/`)]
;(async()=>{
 const browser = await chromium.launch({channel:'chrome',headless:true})
 const results = {base,checkedAt:new Date().toISOString(),pages:[],errors:[],checks:[]}
 for (const javaScriptEnabled of [false,true]) {
  const context=await browser.newContext({javaScriptEnabled})
  await context.route('**/*', r => new URL(r.request().url()).origin === new URL(base).origin ? r.continue() : r.abort())
  const page=await context.newPage()
  page.on('pageerror',e=>results.errors.push(e.message))
  for (const width of [390,1440]) for (const route of routes) {
   await page.setViewportSize({width,height:900})
   const response=await page.goto(base+route,{waitUntil:'load'})
   await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,2000))]))
   if(javaScriptEnabled) await page.waitForFunction(()=>typeof window.gtag === 'function')
   const state=await page.evaluate(()=>({title:document.title,lang:document.documentElement.lang,dir:document.documentElement.dir,h1:[...document.querySelectorAll('h1')].map(e=>e.textContent),canonical:document.querySelector('link[rel=canonical]')?.href,overflow:document.documentElement.scrollWidth>innerWidth+1,tables:document.querySelectorAll('table').length,lists:document.querySelectorAll('.lp-blog-prose ol').length,prose:document.querySelector('.lp-blog-prose')?.textContent,languageLinks:document.querySelectorAll('.lp-footer-languages a[hreflang]').length,brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)}))
   results.pages.push({route,width,javaScriptEnabled,status:response.status(),...state})
   if (javaScriptEnabled && width===390 && ['/fa/','/fa/photo-calorie-calculator/',routes[5],routes[9]].includes(route)) await page.screenshot({path:`${output}/mobile-${routes.indexOf(route)}.png`,fullPage:false})
  }
  if(javaScriptEnabled){
   await page.goto(base+'/fa/'); await page.locator('#hub-grams').fill('۲۰۰'); await page.getByRole('button',{name:'افزودن به جمع وعده‌ها'}).click(); await page.getByRole('button',{name:'افزودن به جمع وعده‌ها'}).click()
   const events=await page.evaluate(()=>window.dataLayer.map(x=>Array.from(x)).filter(x=>x[0]==='event'&&x[1]==='calculator_complete'))
   results.checks.push({name:'food completion once without personal data',events,pass:events.length===1&&!JSON.stringify(events).includes('grams')})
   await page.locator('#hub-grams').fill('-1');results.checks.push({name:'invalid weight disabled',pass:await page.getByRole('button',{name:'افزودن به جمع وعده‌ها'}).isDisabled()})
   await page.locator('a[href="/fa/photo-calorie-calculator/"]').first().click();await page.waitForURL('**/fa/photo-calorie-calculator/')
   await page.waitForFunction(()=>document.querySelector('link[rel=canonical]')?.href==='https://calkilo.com/fa/photo-calorie-calculator/')
   results.checks.push({name:'client navigation lang and canonical',state:await page.evaluate(()=>({lang:document.documentElement.lang,canonical:document.querySelector('link[rel=canonical]').href}))})
  }
  await context.close()
 }
 await browser.close();
 if(results.errors.length || results.pages.some(p=>p.status!==200||p.h1.length!==1||p.overflow||p.languageLinks!==7)||results.checks.some(c=>c.pass===false)) process.exitCode=1
 fs.writeFileSync(`${output}/browser.json`,JSON.stringify(results,null,2));console.log(JSON.stringify({pages:results.pages.length,errors:results.errors,issues:results.pages.filter(p=>p.status!==200||p.h1.length!==1||p.overflow),checks:results.checks},null,2))
})().catch(e=>{console.error(e);process.exit(1)})
