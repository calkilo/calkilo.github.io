const {chromium}=require('/Users/mohammad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const out=[];
 const routes=['/','/fa/','/fa/photo-calorie-calculator/','/it/calcolo-calorie-con-foto-gratis/','/fa/calories/adas-polo/','/calorie-calculator/','/fa/snappfood-nutrition-calculator/'];
 for(const route of routes){
  const context=await browser.newContext({viewport:{width:390,height:844}}); const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   const response=await page.goto('https://calkilo.com'+route,{waitUntil:'networkidle',timeout:45000});
   const data=await page.evaluate(()=>({title:document.title,lang:document.documentElement.lang,dir:document.documentElement.dir,canonical:document.querySelector('link[rel=canonical]')?.href,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText),overflow:document.documentElement.scrollWidth>innerWidth+1,brokenImages:[...document.images].filter(x=>x.complete&&!x.naturalWidth&&x.getAttribute('src')).map(x=>x.src),text:document.querySelector('main')?.innerText||document.body.innerText,resources:performance.getEntriesByType('resource').map(x=>({url:x.name,bytes:x.transferSize,duration:x.duration})),navigation:performance.getEntriesByType('navigation').map(x=>({ttfb:x.responseStart-x.requestStart,dom:x.domContentLoadedEventEnd,load:x.loadEventEnd}))}));
   out.push({route,status:response.status(),errors,...data});
   if(route==='/fa/photo-calorie-calculator/'||route==='/fa/')await page.screenshot({path:'reports/seo-2026-11-29/'+(route==='/fa/'?'fa-home':'fa-photo')+'.png',fullPage:true});
  }catch(e){out.push({route,error:e.message})}finally{await context.close()}
  fs.writeFileSync('reports/seo-2026-11-29/browser.json',JSON.stringify(out,null,2));console.log(route);
 }
 await browser.close();
})();
