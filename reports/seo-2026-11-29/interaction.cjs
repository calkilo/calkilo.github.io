const {chromium}=require('/Users/mohammad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});const out={};
 const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();
 await p.goto('https://calkilo.com/fa/',{waitUntil:'networkidle'});
 await p.locator('#hub-grams').fill('۲۰۰');out.calculator200=await p.locator('#hub-result').innerText();
 await p.locator('#hub-grams').fill('-1');out.invalidWeight=await p.locator('#hub-result').innerText();
 await p.locator('#hub-grams').fill('100');
 out.hiddenBefore=await p.locator('.lp-reveal:not(.is-visible)').count();
 for(let y=0;y<20000;y+=600){await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await p.waitForTimeout(80)}
 await p.waitForTimeout(500);
 out.hiddenAfter=await p.locator('.lp-reveal:not(.is-visible)').count();
 out.frames=p.frames().map(f=>f.url());
 out.footer=await p.locator('footer').innerText();
 await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
 await p.screenshot({path:'reports/seo-2026-11-29/fa-home-scrolled.png',fullPage:true});
 await c.close();
 const no=await b.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});const n=await no.newPage();out.noJs=[];
 for(const route of ['/fa/','/fa/photo-calorie-calculator/','/fa/calories/adas-polo/']){
  await n.goto('https://calkilo.com'+route);out.noJs.push({route,h1:await n.locator('h1').innerText(),mainVisible:await n.locator('main').isVisible(),links:await n.locator('a[href]').count()});
 }
 await b.close();fs.writeFileSync('reports/seo-2026-11-29/interaction.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out));
})();
