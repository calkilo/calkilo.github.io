import concurrent.futures as cf,json,re,socket,time,urllib.request,urllib.error,xml.etree.ElementTree as ET
from pathlib import Path
base='https://calkilo.com'; dest=Path(__file__).parent
import subprocess

def raw(url):
 p=subprocess.run(['curl','--noproxy','*','--resolve','calkilo.com:443:104.21.42.237','--resolve','calkilo.com:80:104.21.42.237','--resolve','www.calkilo.com:443:104.21.42.237','--resolve','www.calkilo.com:80:104.21.42.237','-sS','-i','--compressed','--max-time','25','-w','\\n__CALKILO_META__%{json}',url],capture_output=True)
 if p.returncode:raise Exception(p.stderr.decode())
 content,meta=p.stdout.rsplit(b'\n__CALKILO_META__',1)
 headers,body=content.split(b'\r\n\r\n',1)
 return json.loads(meta),dict(line.split(': ',1) for line in headers.decode().split('\r\n')[1:] if ': ' in line),body

def fetch(url):
 try:meta,h,body=raw(url)
 except Exception as e:return {'url':url,'error':str(e)}
 text=body.decode('utf8','replace')
 def match(pattern):
  m=re.search(pattern,text,re.I);return m.group(1) if m else None
 return {'url':url,'status':meta['http_code'],'seconds':meta['time_total'],'ttfb':meta['time_starttransfer'],'bytes':len(body),'transferBytes':meta['size_download'],'headers':h,'title':match(r'<title>(.*?)</title>'),'canonical':match(r'<link[^>]*rel="canonical"[^>]*href="([^"]+)"'),'metaRefresh':match(r'<meta[^>]*http-equiv="refresh"[^>]*content="([^"]+)"'),'robots':match(r'<meta[^>]*name="robots"[^>]*content="([^"]+)"')}
sitemaps={}
for name in ['sitemap.xml','blog-sitemap.xml','food-sitemap.xml']:
 meta,headers,xml=raw(base+'/'+name)
 (dest/name).write_bytes(xml);sitemaps[name]=[x.text for x in ET.fromstring(xml).iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
foods=sitemaps['food-sitemap.xml'];sample=foods[:40]+foods[::max(1,len(foods)//35)]
urls=list(dict.fromkeys(sitemaps['sitemap.xml']+sitemaps['blog-sitemap.xml']+sample+[base+'/robots.txt',base+'/llms.txt',base+'/missing-audit-route/',base+'/index.html','http://calkilo.com/','https://www.calkilo.com/','http://www.calkilo.com/',base+'/contact',base+'/fa/features/']))
with cf.ThreadPoolExecutor(max_workers=4) as pool:results=list(pool.map(fetch,urls))
(dest/'http.json').write_text(json.dumps({'sitemapCounts':{k:len(v) for k,v in sitemaps.items()},'sampledURLs':len(urls),'results':results},indent=2))
print(json.dumps({'count':len(results),'issues':[r for r in results if r.get('status')!=200]},indent=2))
