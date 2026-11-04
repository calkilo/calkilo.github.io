import pathlib,urllib.request,urllib.error,socket,json,concurrent.futures
root=pathlib.Path('/var/www/calkilo-landing/current');original=socket.getaddrinfo
socket.getaddrinfo=lambda host,*args,**kwargs: original('127.0.0.1' if host in ['calkilo.com','www.calkilo.com'] else host,*args,**kwargs)
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args,**kwargs): return None
opener=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect)
redirects={line.split()[0]:line.split()[1] for line in (root/'_redirects').read_text().splitlines() if line.strip() and not line.startswith('#')}
checks=[]
for old,new in redirects.items():
 while new in redirects:new=redirects[new]
 checks.append(('https://calkilo.com'+old+'?audit=1','https://calkilo.com'+new+'?audit=1'))
for lang in ['','fa/','ar/','it/','nl/','ru/','zh/']:
 for origin in ['http://calkilo.com/','http://www.calkilo.com/','https://www.calkilo.com/']:
  checks.append((origin+lang+'?audit=1','https://calkilo.com/'+lang+'?audit=1'))
 checks.append(('https://calkilo.com/'+lang+'index.html?audit=1','https://calkilo.com/'+lang+'?audit=1'))
def check(pair):
 url,expected=pair
 try:
  try:r=opener.open(urllib.request.Request(url,method='HEAD'),timeout=10)
  except urllib.error.HTTPError as e:r=e
  with r:return {'url':url,'passed':r.status==301 and r.headers.get('Location')==expected,'status':r.status,'location':r.headers.get('Location'),'expected':expected}
 except Exception as e:return {'url':url,'passed':False,'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:result=list(ex.map(check,checks))
print(json.dumps({'checks':len(result),'passed':sum(r['passed'] for r in result),'issues':[r for r in result if not r['passed']]},indent=2))
