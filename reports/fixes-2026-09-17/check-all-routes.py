import pathlib,concurrent.futures,urllib.request,urllib.error,json,time,collections
root=pathlib.Path('/var/www/calkilo-landing/current')
routes=['/'+str(p.relative_to(root))[:-10] for p in root.rglob('index.html')]
redirects={}
for line in (root/'_redirects').read_text().splitlines():
 if line.strip() and not line.startswith('#'):
  old,new,code=line.split();redirects[old]=new
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args,**kwargs):return None
opener=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect)
def check(route):
 expected=301 if route in redirects else 200
 try:
  request=urllib.request.Request('https://calkilo.com'+route,headers={'User-Agent':'CalkiloDeploymentAudit/1.0'},method='HEAD')
  try:response=opener.open(request,timeout=20)
  except urllib.error.HTTPError as e:response=e
  with response:
   data={'route':route,'status':response.status}
   if response.status != expected:data['expected']=expected
   if expected==301:
    dest=redirects[route]
    while dest in redirects:dest=redirects[dest]
    if response.headers.get('Location')!='https://calkilo.com'+dest:data['badLocation']=response.headers.get('Location')
   return data
 except Exception as e:return {'route':route,'error':str(e)}
t=time.time()
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:results=list(ex.map(check,routes))
print(json.dumps({'release':str(root.resolve()),'method':'HTTPS HEAD through public Cloudflare; no redirects followed','routes':len(routes),'seconds':time.time()-t,'statusCounts':dict(collections.Counter(r.get('status','error') for r in results)),'issues':[r for r in results if any(k in r for k in ['expected','badLocation','error'])]},indent=2))
