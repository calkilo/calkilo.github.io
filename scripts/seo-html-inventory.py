"""Inspect every sitemap HTML and its internal discovery graph, without JavaScript."""
import collections, json, urllib.parse, xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
class Page(HTMLParser):
 def __init__(self,text):
  super().__init__();self.links=set();self.alts={};self.title='';self.description='';self.canonical='';self.robots='';self.lang='';self.direction='';self.insideTitle=False;self.schema=False;self.schemas=[];self.buffer='';self.feed(text)
 def handle_starttag(self,tag,attrs):
  d=dict(attrs)
  if tag=='html':self.lang=d.get('lang');self.direction=d.get('dir')
  if tag=='title':self.insideTitle=True
  if tag=='a' and d.get('href'):self.links.add(d['href'])
  if tag=='meta' and d.get('name')=='description':self.description=d.get('content','')
  if tag=='meta' and d.get('name')=='robots':self.robots=d.get('content','')
  if tag=='link' and d.get('rel')=='canonical':self.canonical=d.get('href')
  if tag=='link' and d.get('hreflang'):self.alts[d['hreflang']]=d.get('href')
  if tag=='script' and d.get('type')=='application/ld+json':self.schema=True;self.buffer=''
 def handle_data(self,data):
  if self.insideTitle:self.title+=data
  if self.schema:self.buffer+=data
 def handle_endtag(self,tag):
  if tag=='title':self.insideTitle=False
  if tag=='script' and self.schema:
   try:self.schemas.append(json.loads(self.buffer))
   except ValueError:self.schemas.append('INVALID')
   self.schema=False
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
counts={f:len(ET.parse('public/'+f).findall('s:url',ns)) for f in ['sitemap.xml','blog-sitemap.xml','food-sitemap.xml']}
urls={e.text for f in counts for e in ET.parse('public/'+f).findall('s:url/s:loc',ns)}
pages={};errors=[];titles=collections.defaultdict(list);descriptions=collections.defaultdict(list)
for url in sorted(urls):
 path=urllib.parse.unquote(urllib.parse.urlsplit(url).path);file=Path('out'+path)/'index.html'
 if not file.exists():errors.append([path,'missing HTML']);continue
 page=Page(file.read_text());pages[path]=page;titles[page.title].append(path);descriptions[page.description].append(path)
 if page.canonical!=url:errors.append([path,'non-self canonical',page.canonical])
 if not page.title or not page.description:errors.append([path,'missing metadata'])
 if 'noindex' in page.robots:errors.append([path,'noindex in sitemap'])
 if 'INVALID' in page.schemas:errors.append([path,'invalid JSON-LD'])
 expected=path.split('/')[1] if path.split('/')[1] in ['fa','ar','it','ru','nl','zh'] else 'en'
 if page.lang!=expected or page.direction!=('rtl' if expected in ['fa','ar'] else 'ltr'):errors.append([path,'language mismatch',page.lang,page.direction])
graph={};broken=set();altErrors=[]
for path,page in pages.items():
 links=set()
 for link in page.links:
  u=urllib.parse.urlsplit(urllib.parse.urljoin('https://calkilo.com'+path,link))
  if u.netloc!='calkilo.com':continue
  target=urllib.parse.unquote(u.path)
  if target not in pages and target+'/' in pages:target+='/'
  if target in pages:links.add(target)
  else:
   f=Path('out'+target)
   if not f.exists() and not f.with_suffix('.html').exists():broken.add((path,target))
 graph[path]=links
 for lang,url in page.alts.items():
  target=urllib.parse.unquote(urllib.parse.urlsplit(url).path)
  if target not in pages:altErrors.append([path,lang,target,'missing/nonindexable']);continue
  if lang!='x-default' and pages[target].alts.get(page.lang)!=page.canonical:altErrors.append([path,lang,target,'not reciprocal'])
depths={'/':0};queue=collections.deque(['/'])
while queue:
 path=queue.popleft()
 for t in graph.get(path,[]):
  if t not in depths:depths[t]=depths[path]+1;queue.append(t)
report={'scope':'all local sitemap URLs; outgoing links checked against exported files; graph limited to sitemap pages','sitemaps':counts,'unique':len(urls),'errors':errors,'duplicateTitles':{k:v for k,v in titles.items() if len(v)>1},'duplicateDescriptions':{k:v for k,v in descriptions.items() if len(v)>1},'brokenLinks':sorted(broken),'hreflangErrors':altErrors,'unreachableFromEnglishHome':sorted(set(pages)-set(depths)),'maxDepth':max(depths.values()),'depthDistribution':dict(collections.Counter(depths.values()))}
Path('reports/seo-2026-10-21/html-inventory.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps({k:(len(v) if isinstance(v,(list,dict)) else v) for k,v in report.items()},ensure_ascii=False))
