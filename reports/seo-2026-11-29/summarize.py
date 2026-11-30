import json,collections,gzip
from pathlib import Path
from urllib.parse import urlsplit,unquote
P=Path(__file__).parent
def summary(rows):
    pages={r['url']:r for r in rows};issues=collections.defaultdict(list)
    titles=collections.defaultdict(list);descriptions=collections.defaultdict(list)
    for u,r in pages.items():
        if r.get('error'): issues['networkOrFileError'].append([u,r['error']]);continue
        if r.get('status',200)!=200:issues['httpErrors'].append([u,r.get('status')]);continue
        if r.get('redirects'):issues['redirects'].append([u,r.get('final')]);continue
        for key in ['title','description','h1','canonical']:
            if len(r.get(key,[]))!=1 or not r[key][0]: issues[key].append([u,r.get(key)])
        if r.get('canonical')!=[u]:issues['nonSelfCanonical'].append([u,r.get('canonical')])
        if 'noindex' in ','.join(r.get('robots',[])):issues['noindex'].append(u)
        if 'INVALID' in r.get('schemas',[]):issues['invalidSchemaJson'].append(u)
        if r.get('missingAlt'):issues['missingAlt'].append([u,r['missingAlt']])
        lang=urlsplit(u).path.split('/')[1];lang=lang if lang in ['fa','it','nl','ru','zh','ar'] else 'en'
        if r.get('lang')!=lang:issues['language'].append([u,r.get('lang')])
        titles[str(r.get('title'))].append(u);descriptions[str(r.get('description'))].append(u)
        for l,v in r.get('alternates',{}).items():
            if l!='x-default' and v in pages and pages[v].get('alternates',{}).get(r.get('lang'))!=u:issues['hreflangReciprocity'].append([u,l,v])
    for k,groups in [('duplicateTitles',titles),('duplicateDescriptions',descriptions)]:
        issues[k]=[v for v in groups.values() if len(v)>1]
    depth={'https://calkilo.com/':0};q=collections.deque(depth)
    while q:
        u=q.popleft()
        for v in pages.get(u,{}).get('links',[]):
            if v in pages and v not in depth:depth[v]=depth[u]+1;q.append(v)
    unknown={v for r in rows for v in r.get('links',[]) if v not in pages and not urlsplit(v).query}
    broken=[]
    for v in sorted(unknown):
        path=Path('out')/unquote(urlsplit(v).path).lstrip('/')
        if not path.exists() and not path.with_suffix('.html').exists():broken.append(v)
    return dict(total=len(rows),statuses=dict(collections.Counter(str(r.get('status','local' if not r.get('error') else 'error')) for r in rows)),issues=dict(issues),issueCounts={k:len(v) for k,v in issues.items()},unreachable=[u for u in pages if u not in depth],depths=dict(collections.Counter(depth.values())),linkedNotInInventory=sorted(unknown),linkedMissingInLocalExport=broken)
for source in ['local-inventory.json','live-crawl.jsonl']:
    if (P/source).exists():text=(P/source).read_text()
    elif (P/(source+'.gz')).exists():text=gzip.open(P/(source+'.gz'),'rt').read()
    else:continue
    rows=json.loads(text) if source.endswith('.json') else [json.loads(l) for l in text.split('\n') if l.endswith('}')]
    result=summary(rows);(P/(source.split('.')[0]+'-summary.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    print(source,json.dumps({k:result[k] for k in ['total','statuses','issueCounts','depths']},ensure_ascii=False));print('unreachable',len(result['unreachable']),'linked missing local',result['linkedMissingInLocalExport'][:20])
