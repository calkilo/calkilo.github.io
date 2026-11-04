import pathlib,re,json,html,xml.etree.ElementTree as ET,collections
root=pathlib.Path('/var/www/calkilo-landing/current');base='https://calkilo.com';issues=[];titles=collections.defaultdict(list);alts={};checked=set();noindex=0
urls=[]
for name in ['sitemap.xml','blog-sitemap.xml','food-sitemap.xml']:
 urls += [x.text for x in ET.parse(root/name).iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
urlset=set(urls)
def match(s,p):
 m=re.search(p,s,re.I);return html.unescape(m.group(1)) if m else ''
for url in urls:
 path=root/(url.removeprefix(base).strip('/')+'/index.html' if url!=base+'/' else 'index.html')
 if not path.exists():issues.append({'url':url,'issue':'missing export'});continue
 s=path.read_text();title=match(s,r'<title[^>]*>(.*?)</title>');desc=match(s,r'<meta[^>]+name="description"[^>]+content="([^"]*)"');canonical=match(s,r'<link[^>]+rel="canonical"[^>]+href="([^"]*)"');robots=match(s,r'<meta[^>]+name="robots"[^>]+content="([^"]*)"');lang=match(s,r'<html[^>]+lang="([^"]*)"');direction=match(s,r'<html[^>]+dir="([^"]*)"')
 for issue,failed in [('missing title',not title),('missing description',not desc),('non-self canonical',canonical!=url),('noindex in sitemap','noindex' in robots),('H1 count',len(re.findall(r'<h1(?:\s|>)',s,re.I))!=1),('missing language',not lang),('wrong RTL',lang in ['fa','ar'] and direction!='rtl')]:
  if failed:issues.append({'url':url,'issue':issue})
 titles[(lang,title)].append(url)
 alts[url]=[html.unescape(x) for x in re.findall(r'<link[^>]+rel="alternate"[^>]+hreflang="(?!x-default)[^"]+"[^>]+href="([^"]+)"',s,re.I)]
 for schema in re.findall(r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>',s,re.I):
  try:json.loads(html.unescape(schema))
  except Exception as e:issues.append({'url':url,'issue':'invalid JSON-LD','detail':str(e)})
for url,links in alts.items():
 for dest in links:
  if dest.startswith(base) and (dest not in urlset or url not in alts.get(dest,[])):issues.append({'url':url,'issue':'nonreciprocal or noncanonical hreflang','target':dest})
duplicates=[{'title':t,'urls':v} for (_,t),v in titles.items() if len(v)>1]
print(json.dumps({'release':str(root.resolve()),'canonicalURLs':len(urlset),'issues':issues,'duplicateTitles':duplicates},indent=2,ensure_ascii=False))
