"""run.py <label> <base url> <workers> <first rep> <last rep> <timeout s> <job[:size]>...
Runs each check once per size per repeat, several at a time. One log per run in logs/<label>/; results in logs/<label>.jsonl"""
import re, sys, os, subprocess, time, json, threading, queue, pathlib
S = pathlib.Path(os.environ['WORK'])
label, base, workers, r0, r1, tmo = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
app = pathlib.Path(os.environ['APP'])
PX = {'phone': '390x844', 'tablet': '820x1180', 'desktop': '1440x900'}
FILE = {'top250full': 'top250', 'sign-in-prod': 'sign-in'}
def args(name, size):
    if size == 'unit': return ['1']
    if name in ('top50', 'top250full'): return [size]
    if name == 'top250': return [size, '20']
    if name == 'sign-in-prod': return [size, '1', 'prod']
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
        env = dict(os.environ, GYM_BASE=os.environ.get('AUTH', base) if name == 'sign-in-on' else os.environ.get('REALB', base) if name == 'sign-in-prod' else base, PYTHONUTF8='1', PYTHONIOENCODING='utf-8')
        if name == 'suggested-weight' and size in PX: env['GYM_SIZES'] = PX[size]
        t = time.time()
        with open(S / 'logs' / label / f'{name}-{size}-{rep}.log', 'w', encoding='utf-8') as f:
            p = subprocess.Popen([sys.executable, f'scripts/check-{FILE.get(name, name)}.py', *args(name, size)], cwd=app, env=env, stdout=f, stderr=subprocess.STDOUT)
            try: code = p.wait(tmo)
            except subprocess.TimeoutExpired:
                p.kill(); code = 'timeout'
        txt = open(S / 'logs' / label / f'{name}-{size}-{rep}.log', encoding='utf-8', errors='replace').read(); fails = None
        got = None
        for m in re.finditer(r'^\{', txt, re.M):
            try: got = json.JSONDecoder().raw_decode(txt[m.start():])[0]
            except Exception: pass
        if got: fails = got.get('fails') or ([f"failed {got['failed']}: " + txt[-600:]] if got.get('failed') else [])
        if fails: code = f'{len(fails)} fails'
        elif code == 0 and fails is None and size != 'unit': code = 'no result'
        if code != 0 and not fails: fails = [' '.join(re.findall(r'line \d+, in run', txt)) + ' ' + txt[-500:]]
        with lock:
            row = dict(name=name, size=size, rep=rep, code=code, fails=[str(f)[:600] for f in (fails or [])][:12], secs=round(time.time() - t)); out.write(json.dumps(row) + '\n'); out.flush()
            if code != 0: print(row, flush=True)
t0 = time.time(); ts = [threading.Thread(target=work) for _ in range(workers)]
[t.start() for t in ts]; [t.join() for t in ts]
print(f'{n} runs in {time.time() - t0:.0f} s')
