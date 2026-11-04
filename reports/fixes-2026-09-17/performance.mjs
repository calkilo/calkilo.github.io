import fs from 'node:fs';
import lighthouse from '/tmp/calkilo-audit-runtime/node_modules/lighthouse/core/index.js';
import {launch} from '/tmp/calkilo-audit-runtime/node_modules/chrome-launcher/dist/index.js';
const dir=new URL('.',import.meta.url).pathname;
const food=new URL(fs.readFileSync('public/food-sitemap.xml','utf8').match(/<loc>([^<]*\/reference\/[^<]*)<\/loc>/)[1]).pathname;
const cases=[['/', 'mobile'],['/fa/','mobile'],['/fa/calories/','mobile'],[food,'mobile'],['/','desktop'],['/fa/','desktop'],['/','mobile'],['/fa/','mobile'],['/ar/','mobile'],['/it/','mobile'],['/nl/','mobile'],['/ru/','mobile'],['/zh/','mobile']];
const results=[];
for(let i=0;i<cases.length;i++){
 const [route,device]=cases[i];
 const chrome=await launch({chromePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',chromeFlags:['--headless','--no-proxy-server','--disable-quic','--host-resolver-rules=MAP calkilo.com 104.21.42.237, MAP www.calkilo.com 104.21.42.237']});
 try{
 const options={port:chrome.port,logLevel:'error',output:['json','html'],onlyCategories:['performance','accessibility','best-practices','seo'],blockedUrlPatterns:['*google-analytics.com*','*googletagmanager.com*']};
 if(device==='desktop')Object.assign(options,{formFactor:'desktop',screenEmulation:{mobile:false,width:1350,height:940,deviceScaleFactor:1,disabled:false},throttling:{rttMs:40,throughputKbps:10240,cpuSlowdownMultiplier:1}});
 const run=await lighthouse('https://calkilo.com'+route,options); const r=run.lhr;
 fs.writeFileSync(dir+`lighthouse-${i+1}-${device}.json`,run.report[0]);fs.writeFileSync(dir+`lighthouse-${i+1}-${device}.html`,run.report[1]);
 const result={route,device,run:i+1,fetchTime:r.fetchTime,version:r.lighthouseVersion,scores:Object.fromEntries(Object.entries(r.categories).map(([k,v])=>[k,Math.round(v.score*100)])),metrics:Object.fromEntries(['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','speed-index','server-response-time','total-byte-weight'].map(k=>[k,{value:r.audits[k]?.numericValue,display:r.audits[k]?.displayValue}])),failed:Object.entries(r.audits).filter(([k,a])=>a.score!==null&&a.score<1).map(([id,a])=>({id,title:a.title,score:a.score,display:a.displayValue,details:a.details})),warnings:r.runWarnings,runtimeError:r.runtimeError};
 results.push(result);console.log(JSON.stringify({...result,failed:result.failed.map(x=>({id:x.id,display:x.display}))}));
 }catch(e){results.push({route,device,error:e.message});console.error(e.message)}finally{await chrome.kill()}
 fs.writeFileSync(dir+'performance.json',JSON.stringify(results,null,2));
}
