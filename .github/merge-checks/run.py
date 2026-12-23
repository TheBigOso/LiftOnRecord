"""run.py <label> <base url> <workers> <first rep> <last rep> <timeout s> <job[:size]>...
Runs each check once per size per repeat, several at a time. One log per run in logs/<label>/; results in logs/<label>.jsonl"""
import sys, os, subprocess, time, json, threading, queue, pathlib
S = pathlib.Path(os.environ['WORK'])
label, base, workers, r0, r1, tmo = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
app = pathlib.Path(os.environ['APP'])
PX = {'phone': '390x844', 'tablet': '820x1180', 'desktop': '1440x900'}
def args(name, size):
    if size == 'unit': return ['1']
    if name == 'calendar': return ['browser', size, '1']
    if name == 'a11y': return [size]
    if name == 'exercise-order': return ['1', size]
    if name in ('suggested-weight', 'menu'): return ['1']
    return [size, '1']
jobs = queue.Queue(); n = 0
for rep in range(r0, r1 + 1):
    for j in sys.argv[7:]:
        name, _, sz = j.partition(':')
        for size in (sz.split(',') if sz else ['phone', 'tablet', 'desktop']):
            jobs.put((name, size, rep)); n += 1
(S / 'logs' / label).mkdir(parents=True, exist_ok=True)
out = open(S / 'logs' / f'{label}.jsonl', 'a'); lock = threading.Lock()
def work():
    while True:
        try: name, size, rep = jobs.get_nowait()
        except queue.Empty: return
        env = dict(os.environ, GYM_BASE=base, PYTHONUTF8='1', PYTHONIOENCODING='utf-8')
        if name == 'suggested-weight' and size in PX: env['GYM_SIZES'] = PX[size]
        t = time.time()
        with open(S / 'logs' / label / f'{name}-{size}-{rep}.log', 'w', encoding='utf-8') as f:
            p = subprocess.Popen([sys.executable, f'scripts/check-{name}.py', *args(name, size)], cwd=app, env=env, stdout=f, stderr=subprocess.STDOUT)
            try: code = p.wait(tmo)
            except subprocess.TimeoutExpired:
                p.kill(); code = 'timeout'
        txt = open(S / 'logs' / label / f'{name}-{size}-{rep}.log', encoding='utf-8', errors='replace').read(); fails = None
        try: fails = json.loads(txt[txt.index('{'):txt.rindex('}') + 1]).get('fails')
        except Exception: pass
        if fails: code = f'{len(fails)} fails'
        elif code == 0 and fails is None and size != 'unit': code = 'no result'
        with lock:
            row = dict(name=name, size=size, rep=rep, code=code, fails=[str(f)[:300] for f in (fails or [])][:12], secs=round(time.time() - t)); out.write(json.dumps(row) + '\n'); out.flush()
            if code != 0: print(row, flush=True)
t0 = time.time(); ts = [threading.Thread(target=work) for _ in range(workers)]
[t.start() for t in ts]; [t.join() for t in ts]
print(f'{n} runs in {time.time() - t0:.0f} s')
