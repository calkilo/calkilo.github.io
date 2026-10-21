import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
// Use an installed QA runtime; no dependency or lockfile changes required.
const runtime = process.env.CALKILO_LIGHTHOUSE_RUNTIME
if (!runtime) throw new Error('Set CALKILO_LIGHTHOUSE_RUNTIME to the node_modules directory containing lighthouse and chrome-launcher')
const {default:lighthouse} = await import(pathToFileURL(`${runtime}/lighthouse/core/index.js`))
const chromeLauncher = await import(pathToFileURL(`${runtime}/chrome-launcher/dist/index.js`))
const output='reports/seo-2026-10-21'
const base='http://127.0.0.1:8081'
const manifest=JSON.parse(await readFile('data/blog-manifest.json','utf8'))
const food=[...(await readFile('public/food-sitemap.xml','utf8')).matchAll(/<loc>([^<]+171688[^<]*)<\/loc>/g)][0][1]
const routes=['/','/fa/','/fa/photo-calorie-calculator/',new URL(food).pathname,`/fa/blog/${manifest.languages.fa.posts[0].slug}/`,'/calorie-calculator/','/bmi-calculator/']
await mkdir(output,{recursive:true})
const summary=[]
for(const [index,route] of routes.entries()){
 const runs=[]
 for(let run=1;run<=3;run++){
  const chrome=await chromeLauncher.launch({chromeFlags:['--headless','--no-sandbox']})
  try{
   const result=await lighthouse(base+route,{port:chrome.port,output:'json',onlyCategories:['performance','seo'],logLevel:'error',blockedUrlPatterns:['*googletagmanager*','*google-analytics*']})
   await writeFile(`${output}/lh-${index}-${run}.json`,result.report)
   const lhr=result.lhr;const audits=lhr.audits
   runs.push({run,performance:lhr.categories.performance.score,seo:lhr.categories.seo.score,lcp:audits['largest-contentful-paint'].numericValue,cls:audits['cumulative-layout-shift'].numericValue,tbt:audits['total-blocking-time'].numericValue,lcpDetails:audits['lcp-breakdown-insight']?.details,errors:lhr.runtimeError,warnings:lhr.runWarnings})
  }finally{await chrome.kill()}
 }
 const median=key=>runs.map(x=>x[key]).sort((a,b)=>a-b)[1]
 summary.push({route,runs,median:{performance:median('performance'),lcp:median('lcp'),cls:median('cls'),tbt:median('tbt')}})
 await writeFile(`${output}/lighthouse-summary.json`,JSON.stringify({base,conditions:'local gzip preview; default simulated mobile throttling; fresh Chrome per run; analytics blocked; sequential runs; not field data',checkedAt:new Date().toISOString(),pages:summary},null,2))
 console.log(route,JSON.stringify(summary.at(-1).median))
}
