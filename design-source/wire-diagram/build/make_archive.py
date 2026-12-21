"""Freezes the live wire diagram into design-source/wire-diagram/archive/<DAY>-<name>/.

Run from anywhere, after build_data.py and build_html.py have produced the page you want to keep:
  python3 design-source/wire-diagram/build/make_archive.py 2026-12-20-full-flow "Short line about why"

It copies ../data.json and ../index.html into the dated folder and, in the copy of index.html,
puts the whole of data.json inside the page as one script block. The archive then opens by a plain
double click, with no build step, no local server and no browser flag, because it fetches nothing.
The live page is not touched. A README.md is written next to the copy if there is not one already;
fill in why the snapshot was taken.
"""
import json, os, sys, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(HERE, '..')
name = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat() + '-snapshot'
why = sys.argv[2] if len(sys.argv) > 2 else ''
out = os.path.join(D, 'archive', name)
os.makedirs(out, exist_ok=True)

data_text = open(os.path.join(D, 'data.json'), encoding='utf-8').read()
html = open(os.path.join(D, 'index.html'), encoding='utf-8').read()
json.loads(data_text)  # refuse to archive broken data

LOADER = "fetch('data.json').then(r=>r.json())"
assert html.count(LOADER) == 1, 'the loader in index.html has changed, update make_archive.py'
html = html.replace(LOADER, "(window.ARCHIVED_ROWS?Promise.resolve(window.ARCHIVED_ROWS):" + LOADER + ")")

inline = '<script>window.ARCHIVED_ROWS=' + data_text.replace('</', '<\\/') + ';</script>\n'
assert html.count('<body>') == 1
html = html.replace('<body>', '<body>\n' + inline)

banner = ('<div class="note" style="background:#fff1e6;color:#16202b;border-bottom:2px solid #c2410c">'
          '<b>Archived copy, frozen on ' + name[:10] + '.</b> ' + why +
          ' Nothing here is edited again. The diagram that follows the app as it is now lives at '
          '<a href="../../index.html">design-source/wire-diagram/index.html</a>, and this folder\'s '
          '<a href="README.md">README.md</a> says what was frozen and why.</div>\n')
assert html.count('<details class="note"') == 1
html = html.replace('<details class="note"', banner + '<details class="note"', 1)
html = html.replace('<title>', '<title>Archived ' + name[:10] + ': ', 1)

open(os.path.join(out, 'data.json'), 'w', encoding='utf-8').write(data_text)
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(html)
readme = os.path.join(out, 'README.md')
if not os.path.exists(readme):
    open(readme, 'w', encoding='utf-8').write('# Archived wire diagram, ' + name[:10] + '\n\n' + (why or 'Say here what this is and why it was kept.') + '\n')
print('archive written to', os.path.relpath(out, os.path.join(HERE, '..', '..', '..')), '| html', len(html), '| data', len(data_text))
