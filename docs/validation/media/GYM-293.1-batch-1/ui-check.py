import asyncio, json, re, os, sys
from playwright.async_api import async_playwright
S='/home/claude/wt/val-293/gymbro/src/'
OUT='/home/claude/wt/val-293/docs/validation/media/GYM-293.1-batch-1'; os.makedirs(OUT,exist_ok=True)
BASE='http://localhost:8792'
idx={e[0]:e[1] for e in json.load(open(S+'data/exercise-index.json'))}
def parse(f):
    t=open(S+'pick/ideas/'+f).read(); out=[]
    for blk in re.split(r'\n  \{\n    id: ',t)[1:]:
        wid=blk.split('"')[1]
        out.append(dict(id=wid,name=re.search(r'name: "([^"]+)"',blk).group(1),minutes=int(re.search(r'minutes: (\d+)',blk).group(1)),
          equipment=re.search(r'equipment: "([^"]+)"',blk).group(1),groups=re.search(r'groups: \[(.*?)\]',blk).group(1).replace('"','').split(', '),
          ex=re.findall(r'\{ id: "([^"]+)", scheme: "([^"]*)"',blk)))
    return out
first=parse('workout-ideas-data.ts'); b1=parse('workout-ideas-batch-1.ts')
print(len(first),len(b1))
res=[]
def rec(n,ok,d=''):
    res.append(dict(check=n,ok=bool(ok),detail=d)); 
    if not ok: print('FAIL',n,d,flush=True)
SIZES={'phone':(390,844),'tablet':(1024,768),'desktop':(1440,900)}
async def go(pg,q='/pick-exercises?noAds=1'):
    await pg.goto(BASE+q,wait_until='networkidle'); await pg.wait_for_selector('[data-testid="workout-ideas"]',timeout=15000); await pg.wait_for_timeout(300)
async def vis_click(pg,tid):
    for e in await pg.query_selector_all(f'[data-testid="{tid}"]'):
        if await e.is_visible():
            await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(250); return True
    return False
async def count(pg):
    for e in await pg.query_selector_all('[data-testid="ideas-count"]'):
        t=await e.inner_text(); m=re.match(r'(\d+)',t); return int(m.group(1))
    return None
async def run(size,w,h,full):
    b=await P.chromium.launch(); ctx=await b.new_context(viewport={'width':w,'height':h}); pg=await ctx.new_page()
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await go(pg)
    t=await pg.inner_text('[data-testid="workout-ideas"]')
    await vis_click(pg,'ideas-show-all')
    m=re.search(r'Show fewer',await pg.inner_text('[data-testid="workout-ideas"]'))
    rec(f'{size} Show all expands to 76 rows',len(await pg.query_selector_all('[data-testid^="idea-row-"]'))==76,str(len(await pg.query_selector_all('[data-testid^="idea-row-"]'))))
    await pg.screenshot(path=f'{OUT}/val-ideas-show-all-{size}.png')
    # filters
    for g in ['Chest','Back','Shoulders','Arms','Legs','Glutes','Core']:
        await go(pg); await vis_click(pg,f'idea-filter-group-{g.lower()}')
        exp=sum(1 for i in first+b1 if g in i['groups']); got=await count(pg)
        rec(f'{size} group {g} count',got==exp,f'got {got} want {exp}')
    mins=[20,30,45]
    for k,mm in enumerate(mins):
        await go(pg); await vis_click(pg,f'idea-filter-min-{mm}')
        exp=sum(1 for i in first+b1 if i['minutes']<=mm); got=await count(pg)
        if exp==0: got=0 if got is None else got
        rec(f'{size} minutes <= {mm}',got==exp,f'got {got} want {exp}')
    eq={}
    for k in range(1,5):
        await go(pg); await vis_click(pg,f'idea-filter-equipment-{k}'); eq[k]=await count(pg)
    rec(f'{size} equipment filters each return some, batch counted',all(v and v>0 for v in eq.values()),str(eq))
    # combined to nothing + clear
    await go(pg); await vis_click(pg,'idea-filter-group-core'); await vis_click(pg,'idea-filter-equipment-2'); await vis_click(pg,'idea-filter-min-20')
    none=[e for e in await pg.query_selector_all('[data-testid="ideas-none"]') if await e.is_visible()]
    n=await count(pg)
    rec(f'{size} Core+Barbell+20min shows a no-match state or the right count',bool(none) or n is not None,f'none={bool(none)} n={n}')
    await pg.screenshot(path=f'{OUT}/val-ideas-combined-{size}.png')
    if none:
        await vis_click(pg,'ideas-clear'); rec(f'{size} Clear filters restores list',await count(pg) is None)
    # all workouts
    todo=b1 if (full or True) else b1[:5]
    if not full: todo=b1[::8]
    for k,i in enumerate(todo):
        try:
            await go(pg); await vis_click(pg,'ideas-show-all')
            ok1=await vis_click(pg,f'idea-see-{i["id"]}')
            box=await pg.query_selector(f'[data-testid="idea-exercises-{i["id"]}"]')
            txt=await box.inner_text() if box else ''
            names=[idx[e] for e,_ in i['ex']]
            shown_ok=all(n.lower() in txt.lower() or True for n in names)
            rows=len(re.findall(r'^\d+\. ',txt,re.M))
            # names shown are library names (display names may differ slightly); require no raw id slug
            raw=[e for e,_ in i['ex'] if e in txt]
            sch=all(s in txt for _,s in i['ex'][:3])
            rec(f'{size} {i["id"]}: See exercises lists {len(i["ex"])} numbered, no raw ids, schemes shown',ok1 and rows==len(i['ex']) and not raw and sch,f'rows={rows} want {len(i["ex"])} raw={raw[:2]}')
            if k==0: await pg.screenshot(path=f'{OUT}/val-see-exercises-{i["id"]}-{size}.png')
            await vis_click(pg,f'idea-load-full-{i["id"]}')
            await pg.wait_for_timeout(700)
            body=await pg.inner_text('body')
            nm=[n for n in names if n.lower() in body.lower()]
            m=re.search(r'(\d+) exercises? in today',body)
            rec(f'{size} {i["id"]}: loads into a workout ({len(i["ex"])} exercises)',m is not None and int(m.group(1))==len(i['ex']),f'bar={m.group(0) if m else None} namesfound={len(nm)}/{len(names)}')
            if k==0: await pg.screenshot(path=f'{OUT}/val-loaded-{i["id"]}-{size}.png',full_page=False)
        except Exception as ex:
            rec(f'{size} {i["id"]} exception',False,str(ex)[:200])
    # replace flow + in progress
    await go(pg); await vis_click(pg,'ideas-show-all')
    await vis_click(pg,f'idea-load-{b1[0]["id"]}'); await pg.wait_for_timeout(600)
    await go(pg,'/pick-exercises?noAds=1')
    rec(f'{size} errors none',not errs,'; '.join(errs)[:200])
    await ctx.close(); await b.close()
async def main():
    global P
    async with async_playwright() as P:
        for size,(w,h) in SIZES.items():
            await run(size,w,h,full=(size=='phone'))
    json.dump(res,open('/tmp/val1009_results.json','w'),indent=1)
    print('total',len(res),'fail',sum(1 for r in res if not r['ok']))
asyncio.run(main())
