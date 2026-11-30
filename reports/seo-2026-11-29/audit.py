import concurrent.futures as cf, collections, json, time, threading, re
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
import xml.etree.ElementTree as ET
import requests, openpyxl
from bs4 import BeautifulSoup

OUT=Path(__file__).parent
BASE='https://calkilo.com'
local=threading.local()
def get(url):
    if not hasattr(local,'s'):
        local.s=requests.Session(); local.s.headers['User-Agent']='Calkilo-readonly-SEO-audit/1.0'
    for n in range(2):
        try:
            r=local.s.get(url,timeout=15)
            if r.status_code in [429,500,502,503,504] and n==0: time.sleep(2); continue
            return r
        except requests.RequestException:
            if n: raise

def parse(text,url):
    s=BeautifulSoup(text,'html.parser')
    meta=lambda name: [x.get('content','') for x in s.select('meta[name="'+name+'"]')]
    schemas=[]
    for x in s.select('script[type="application/ld+json"]'):
        try: schemas.append(json.loads(x.string or x.text))
        except ValueError: schemas.append('INVALID')
    return dict(title=[x.get_text() for x in s.select('title')],description=meta('description'),robots=meta('robots'),canonical=[x.get('href') for x in s.select('link[rel="canonical"]')],h1=[x.get_text(' ',strip=True) for x in s.select('h1')],lang=s.html.get('lang') if s.html else None,direction=s.html.get('dir') if s.html else None,alternates={x.get('hreflang'):x.get('href') for x in s.select('link[hreflang]')},links=sorted({urljoin(url,x['href']).split('#')[0] for x in s.select('a[href]') if urlsplit(urljoin(url,x['href'])).netloc=='calkilo.com'}),missingAlt=[x.get('src') for x in s.select('img') if not x.has_attr('alt')],schemas=schemas,bytes=len(text.encode()))

def check(url):
    t=time.monotonic()
    try:
        r=get(url)
        d=dict(url=url,status=r.status_code,final=r.url,redirects=[{'status':x.status_code,'url':x.url} for x in r.history],seconds=round(time.monotonic()-t,3),headers={k:v for k,v in r.headers.items() if k.lower() in ['content-type','cache-control','content-encoding','x-robots-tag','cf-cache-status','last-modified']})
        if 'text/html' in r.headers.get('content-type',''): d.update(parse(r.text,r.url))
        return d
    except Exception as e: return dict(url=url,error=str(e))

if __name__=='__main__':
    w=openpyxl.load_workbook('/Users/mohammad/Downloads/calkilo.com-Performance-on-Search-2026-11-29.xlsx',data_only=True)
    sheets={s.title:list(s.values) for s in w}
    (OUT/'gsc-data.json').write_text(json.dumps(sheets,ensure_ascii=False))
    maps={}; urls=set()
    for name in ['sitemap.xml','blog-sitemap.xml','food-sitemap.xml']:
        r=get(BASE+'/'+name); r.raise_for_status(); (OUT/name).write_text(r.text)
        found=[x.text for x in ET.fromstring(r.content).findall('{*}url/{*}loc')]; maps[name]=len(found); urls.update(found)
    (OUT/'sitemap-summary.json').write_text(json.dumps(maps)); print(maps,flush=True)
    # Inspect the complete exported inventory independently; it is an older build, not live proof.
    localrows=[]
    for url in sorted(urls):
        p=Path('out')/unquote(urlsplit(url).path).lstrip('/')/'index.html'
        localrows.append(dict(url=url,**parse(p.read_text(),url)) if p.exists() else dict(url=url,error='local export missing'))
    (OUT/'local-inventory.json').write_text(json.dumps(localrows,ensure_ascii=False)); print('Local inventory complete',len(localrows),flush=True)
    # Live coverage includes every sitemap URL and all additional URLs present in GSC.
    extra={r[0] for r in sheets['Pages'][1:] if r[0].startswith(BASE+'/')}-urls
    ordered=sorted(urls|extra,key=lambda u:('/reference/' in u,u))
    with (OUT/'live-crawl.jsonl').open('w') as f, cf.ThreadPoolExecutor(max_workers=8) as pool:
        for i,row in enumerate(pool.map(check,ordered)):
            f.write(json.dumps(row,ensure_ascii=False)+'\n'); f.flush()
            if (i+1)%100==0: print('Live checked',i+1,'/',len(ordered),flush=True)
    print('Live complete',len(ordered),flush=True)
