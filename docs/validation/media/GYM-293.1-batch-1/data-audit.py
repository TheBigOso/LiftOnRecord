import re,json,collections
S='/home/claude/wt/val-293/gymbro/src/'
G=['Chest','Back','Shoulders','Arms','Legs','Glutes','Core','Cardio','Stretching']
groups=json.load(open(S+'data/exercise-groups.json'))
idx={e[0]:e[1] for e in json.load(open(S+'data/exercise-index.json'))}
pat=re.compile(r'\{ id: "([^"]+)", scheme')
b1=open(S+'pick/ideas/workout-ideas-batch-1.ts').read()
blocks=re.split(r'\n  \{\n    id: ',b1)[1:]
bad=[]; stats=[]
for blk in blocks:
    wid=blk.split('"')[1]; g=set(re.search(r'groups: \[(.*?)\]',blk).group(1).replace('"','').split(', '))
    ex=pat.findall(blk)
    present=collections.Counter(G[groups[e][0]] for e in ex)
    mn=int(re.search(r'minutes: (\d+)',blk).group(1))
    if g!=set(present): bad.append((wid,'declared',sorted(g),'actual',dict(present)))
    if any(e not in idx for e in ex): bad.append((wid,'id not in index'))
    for m in re.finditer(r'scheme: "([^"]*)", reps: \[([^\]]*)\]',blk):
        r=[int(x) for x in m.group(2).split(',') if x.strip()]
        sm=re.match(r'(\d+) x (\d+)',m.group(1))
        if sm and (int(sm.group(1))!=len(r) or any(x!=int(sm.group(2)) for x in r)): bad.append((wid,'scheme/reps mismatch',m.group(1),r))
    # minutes plausibility: sets*~2.5min
    sets=sum(len(re.findall(r'\d+',x)) for x in [] )
    stats.append((wid,mn,len(ex),dict(present)))
print('issues:',len(bad))
for b in bad: print(b)
