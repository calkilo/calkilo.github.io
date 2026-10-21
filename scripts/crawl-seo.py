"""Read-only sitemap audit. Bounded concurrency/retries; network failures are not HTTP failures."""
import argparse, concurrent.futures, datetime, json, time, urllib.request, urllib.error, xml.etree.ElementTree as ET
from pathlib import Path
p=argparse.ArgumentParser(); p.add_argument('--base',default='https://calkilo.com'); p.add_argument('--output',default='reports/seo-2026-10-21/crawl.json'); a=p.parse_args()
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
urls=sorted({e.text for f in ['sitemap.xml','blog-sitemap.xml','food-sitemap.xml'] for e in ET.parse('public/'+f).findall('s:url/s:loc',ns)})
class Trace(urllib.request.HTTPRedirectHandler):
 def __init__(self): self.chain=[]
 def redirect_request(self,req,fp,code,msg,headers,newurl):
  self.chain.append({'status':code,'from':req.full_url,'to':newurl}); return super().redirect_request(req,fp,code,msg,headers,newurl)
def check(url):
 target=a.base+urllib.parse.urlsplit(url).path
 for attempt in range(2):
  trace=Trace(); opener=urllib.request.build_opener(trace)
  try:
   r=opener.open(urllib.request.Request(target,headers={'User-Agent':'Calkilo-readonly-SEO-audit/1.0'}),timeout=8)
   r.read(512); r.close()
   return {'url':url,'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'status':r.status,'final':r.url,'chain':trace.chain,'type':r.headers.get('Content-Type'),'robots':r.headers.get('X-Robots-Tag'),'server':r.headers.get('Server')}
  except urllib.error.HTTPError as e:
   if e.code not in [429,500,502,503,504] or attempt: return {'url':url,'status':e.code,'chain':trace.chain}
  except Exception as e:
   if attempt:return {'url':url,'networkError':str(e),'status':None}
  time.sleep(1)
# Circuit breaker prevents thousands of repeated network timeouts.
results=list(map(check,urls[:3])); blocked=all('networkError' in r for r in results)
if not blocked:
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
  for r in pool.map(check,urls[3:]): results.append(r)
report={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'base':a.base,'urlSource':'local sitemap inventory; live sitemap retrieval must be verified separately','total':len(urls),'checked':len(results),'unverified':urls[len(results):],'circuitBreaker':blocked,'results':results}
Path(a.output).parent.mkdir(parents=True,exist_ok=True); Path(a.output).write_text(json.dumps(report,ensure_ascii=False,indent=2)); print(json.dumps({k:v for k,v in report.items() if k not in ['results','unverified']}))
