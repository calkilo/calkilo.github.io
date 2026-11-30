import {writeFile} from 'node:fs/promises';
import lighthouse from '/Users/mohammad/.npm/_npx/5390d7d89c0de19d/node_modules/lighthouse/core/index.js';
import {launch} from '/Users/mohammad/.npm/_npx/5390d7d89c0de19d/node_modules/chrome-launcher/dist/index.js';
const suffix=process.env.AUDIT_RUN || 'before';
const routes=['/fa/','/fa/photo-calorie-calculator/','/it/photo-calorie-calculator/'];
const results=[];
for(const [i,route] of routes.entries()) {
 const chrome=await launch({chromeFlags:['--headless','--no-sandbox']});
 try {
  const {lhr,report}=await lighthouse('http://127.0.0.1:8081'+route,{port:chrome.port,output:'json',onlyCategories:['performance','seo','accessibility','best-practices'],logLevel:'error',blockedUrlPatterns:['*googletagmanager*','*google-analytics*']});
  await writeFile(`reports/mobile-seo-2026-11-29/lighthouse${suffix}-${i}.json`,report);
  const a=lhr.audits;
  const row={route,fetchTime:lhr.fetchTime,categories:Object.fromEntries(Object.entries(lhr.categories).map(([k,v])=>[k,v.score])),lcp:a['largest-contentful-paint']?.numericValue,fcp:a['first-contentful-paint']?.numericValue,cls:a['cumulative-layout-shift']?.numericValue,tbt:a['total-blocking-time']?.numericValue,bytes:a['total-byte-weight']?.numericValue,error:lhr.runtimeError,warnings:lhr.runWarnings,failed:Object.entries(a).filter(([k,v])=>v.score!==null&&v.score<0.9).map(([k,v])=>({id:k,title:v.title,display:v.displayValue}))};
  results.push(row); console.log(JSON.stringify(row));
  await writeFile(`reports/mobile-seo-2026-11-29/performance${suffix}.json`,JSON.stringify(results,null,2));
 } catch(e) {console.log(route,e.message)} finally {await chrome.kill()}
}
