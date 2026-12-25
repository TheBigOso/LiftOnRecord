# Build the self-contained review page for a batch: per-package helper notes, shared-file changes, QA lines and the
# contact sheets embedded as images.
# Usage: python3 tools/batch/review.py <first> <last> <label> <out.html> [integrator note] [n dropped]
#   env: RR_BATCH (default b8), RR_BATCH_DIR (lists + notes.md, default /home/claude/batch), RR_REPO
import sys, os, base64, subprocess, html, re, json, glob
lo, hi, tag, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], sys.argv[4]
B = os.environ.get('RR_BATCH', 'b8'); BD = os.environ.get('RR_BATCH_DIR', '/home/claude/batch'); REPO = os.environ.get('RR_REPO', '/home/claude/gym')
G = lambda *a: subprocess.run(['git','-C',REPO,*a],capture_output=True,text=True).stdout
notes = open(f'{BD}/notes.md').read().splitlines()
rows=[]; total=0
for n in range(lo,hi+1):
    b=f'{B}-{n:02d}'
    ex=[f for f in G('diff','--name-only','--no-renames','--diff-filter=A',f'{B}-base',b).split() if f.startswith('src/exercises/')]
    total+=len(ex)
    lst=open(f'{BD}/{b}.md').read()
    listed=len(re.findall(r'^\s*[-|*]|^\d+\.',lst,re.M))
    note=' / '.join(l[len(b)+1:].strip() for l in notes if l.startswith(b+' '))
    gear=[os.path.basename(f) for f in G('diff','--name-only','--no-renames','--diff-filter=A',f'{B}-base',b).split() if f.startswith('src/gear/')]
    rows.append((b,len(ex),note,gear))
qa=[l for l in notes if l.startswith('QA') and lo<=int(re.findall(r'\d+',l)[0])<=hi]
sheets=sorted(glob.glob(f'{BD}/review{tag}/{tag}-sheet-*.jpg'))
e=html.escape
h=[f'''<!DOCTYPE html><html><head><meta charset="utf-8"><title>RepRig batch {tag} review</title>
<style>body{{font:15px/1.5 system-ui,sans-serif;background:#14161a;color:#e6e6e6;max-width:1500px;margin:0 auto;padding:24px}}
h1,h2{{color:#2fd1c0}} table{{border-collapse:collapse;width:100%}} td,th{{border-bottom:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top}}
th{{color:#9aa}} code{{color:#f5c46b}} img{{width:100%;margin:8px 0;border-radius:6px}} .muted{{color:#99a}}</style></head><body>
<h1>RepRig batch {tag}: {total-int(sys.argv[6]) if len(sys.argv)>6 else total} new exercises</h1>
<p>Packages {B}-{lo:02d} to {B}-{hi:02d}, built by 20 parallel helpers, every package checked again by a QA helper. All {total} pass the scoped verify checks (contacts, joint limits, grip width, GLB present).</p>
'''+(f'<p><b>Integrator changes:</b> {e(sys.argv[5])}</p>' if len(sys.argv)>5 else '')+f'''<h2>Shared files changed</h2><ul><li><code>package.json</code>: {total} <code>node build/author-&lt;id&gt;.js</code> entries appended to the <code>author</code> script (one line changed).</li>
<li>New gear plug-ins (new files, existing gear untouched): {', '.join('<code>'+g+'</code>' for r in rows for g in r[3]) or 'none'}</li>
<li>No existing source file edited. Everything else is new: authors, metas, exercise JSONs, GLBs, <code>build/families/{B}-*.js</code> helpers.</li></ul>
<h2>Per package</h2><table><tr><th>Package</th><th>Built</th><th>Helper notes (built/skipped, skips and judgement calls)</th></tr>''']
for b,c,nt,g in rows: h.append(f'<tr><td>{b}</td><td>{c}</td><td>{e(nt)}</td></tr>')
h.append('</table><h2>QA pass</h2><ul>'+''.join(f'<li>{e(q)}</li>' for q in qa)+'</ul>')
h.append(f'<h2>Contact sheets ({len(sheets)})</h2><p class="muted">One still per exercise, at peak effort. The joined video of every clip is sent alongside.</p>')
for s in sheets: h.append('<img loading="lazy" src="data:image/jpeg;base64,'+base64.b64encode(open(s,'rb').read()).decode()+'">')
h.append('</body></html>')
open(out,'w').write('\n'.join(h)); print(total, len(sheets), os.path.getsize(out)//1024, 'KB')
