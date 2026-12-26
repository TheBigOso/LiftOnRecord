"""Checks the small page the phone web view shows for a video (GYM-56.6, src/workout/youtube-embed.ts) in Chrome.

The web view itself only exists on a phone, so this is not a test of the phone player. It proves what a browser
engine does with the page: it loads under the app's address, holds exactly one frame (YouTube's privacy-enhanced
player for the right video, no autoplay), tells YouTube which app is asking (the Referer YouTube needs, or it
shows "error 153"), fills its box with no scrolling, and its own rules stop anything else from loading.
YouTube's address is answered by a stand-in here, so this says nothing about YouTube itself.

Usage (from liftonrecord/):  python3 scripts/check-video-page.py [times]     (default 10, at phone, tablet and desktop box sizes)
"""
import asyncio, json, os, shutil, subprocess, sys, tempfile
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
ORIGIN = 'https://host.exp.exponent'
VIDEO = ('zZX5AGyg3VQ', 'How To: Close Grip Dumbbell Press | Save Your Shoulders!, HybridFitness')
# The size of the 16:9 video box on the Exercise page at each screen size.
BOXES = {'phone': (358, 201), 'tablet': (640, 360), 'desktop': (720, 405)}
fails = []; checks = 0


def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)


def page_html():
    """Compiles youtube-embed.ts and asks it for the page, so the check uses the app's own code."""
    out = tempfile.mkdtemp(prefix='video-page-')
    try:
        config = {'compilerOptions': {'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                                      'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True},
                  'files': [os.path.join(SRC, 'workout', 'youtube-embed.ts')]}
        with open(os.path.join(out, 'tsconfig.json'), 'w') as f: json.dump(config, f)
        subprocess.run(['node', os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', os.path.join(out, 'tsconfig.json')], check=True, cwd=ROOT)
        code = 'const m=require(process.argv[1]);process.stdout.write(m.embedPageHtml(process.argv[2],process.argv[3],m.embedOrigin(undefined)))'
        return subprocess.run(['node', '-e', code, os.path.join(out, 'workout', 'youtube-embed.js'), *VIDEO], check=True, capture_output=True, text=True, cwd=out).stdout
    finally:
        shutil.rmtree(out, ignore_errors=True)


async def run(times):
    html = page_html()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for size, (w, h) in BOXES.items():
            for _ in range(times):
                ctx = await b.new_context(viewport={'width': w, 'height': h})
                asked = []; others = []
                async def answer(route):
                    url = route.request.url
                    if url == ORIGIN + '/':
                        await route.fulfill(status=200, content_type='text/html', body=html)
                    elif url.startswith('https://www.youtube-nocookie.com/embed/'):
                        asked.append((url, route.request.headers.get('referer', '')))
                        await route.fulfill(status=200, content_type='text/html', body='<body style="margin:0;background:#222">stand-in</body>')
                    else:
                        others.append(url); await route.abort()
                await ctx.route('**/*', answer)
                pg = await ctx.new_page()
                await pg.goto(ORIGIN + '/', wait_until='load')
                ok(len(asked) == 1, f'{size}: the page asked for {len(asked)} player frames, expected 1')
                if asked:
                    url, referer = asked[0]
                    ok(url.startswith(f'https://www.youtube-nocookie.com/embed/{VIDEO[0]}?playsinline=1&rel=0&origin='), f'{size}: wrong player address {url}')
                    ok('autoplay' not in url, f'{size}: the player address asks for autoplay')
                    ok(referer == ORIGIN + '/', f'{size}: YouTube was told {referer!r}, expected the app address')
                ok(others == [], f'{size}: the page asked for something else: {others}')
                box = await pg.evaluate("""()=>{const f=document.querySelector('iframe').getBoundingClientRect();const d=document.documentElement;
                    return {x:f.x,y:f.y,w:f.width,h:f.height,sw:d.scrollWidth,sh:d.scrollHeight,frames:document.querySelectorAll('iframe').length,scripts:document.scripts.length,title:document.querySelector('iframe').title}}""")
                ok((box['x'], box['y'], box['w'], box['h']) == (0, 0, w, h), f'{size}: the player does not fill the box: {box}')
                ok(box['sw'] <= w and box['sh'] <= h, f'{size}: the page scrolls: {box}')
                ok(box['frames'] == 1 and box['scripts'] == 0, f'{size}: {box["frames"]} frames, {box["scripts"]} scripts')
                ok(box['title'] == VIDEO[1], f'{size}: the frame title is {box["title"]!r}')
                # The page's own rules: a picture, a script and a frame from anywhere else are all stopped.
                blocked = await pg.evaluate("""async()=>{const seen=[];document.addEventListener('securitypolicyviolation',e=>seen.push(e.effectiveDirective));
                    const i=new Image();i.src='https://example.com/x.png';document.body.appendChild(i);
                    const s=document.createElement('script');s.src='https://example.com/x.js';document.body.appendChild(s);
                    const f=document.createElement('iframe');f.src='https://example.com/';document.body.appendChild(f);
                    try{await fetch('https://example.com/data')}catch(e){}
                    await new Promise(r=>setTimeout(r,300));return seen.sort()}""")
                ok(blocked == ['connect-src', 'frame-src', 'img-src', 'script-src-elem'], f'{size}: the page rules stopped {blocked}')
                ok(others == [], f'{size}: something else got out of the page: {others}')
                await ctx.close()
        await b.close()


if __name__ == '__main__':
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    asyncio.run(run(times))
    print(json.dumps({'sizes': list(BOXES), 'runs_per_size': times, 'checks': checks, 'failed': len(fails)}))
    for f in fails[:20]: print('FAIL:', f)
    sys.exit(1 if fails else 0)
