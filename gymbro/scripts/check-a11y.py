"""Readability and tap target check (GYM-255). Two parts:

1. Theme unit tests (no browser):
       python3 scripts/check-a11y.py units [times]
   Compiles src/constants/readability.test.ts to plain JavaScript in a temporary folder and runs it with
   `node --test`, `times` times (default 10, per GYM-100): WCAG AA contrast of every theme colour pair, the
   text size floor (body 15 px, labels 12 px), type.tag for lettering on orange, and the 44 px tap size.
   It also reads every fontSize in src/ and fails on any under the 12 px label floor.

2. Every screen of a test export in a browser:
       EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web && node node_modules/expo/bin/cli serve --port 8082
       python3 scripts/check-a11y.py phone tablet desktop [narrow] [small] [--out report.txt]
   Opens each screen in SCREENS at each size and reports, for every element it can see:
     - contrast: text against the colour behind it (4.5:1, or 3:1 for large text: 24 px, or 18.66 px bold)
     - notbold:  white lettering on Ryan's bright orange #FF7A1A that is not bold. White on that orange is
                 about 2.6:1, under AA, but it is Ryan's decision (CLAUDE.md, Look), so bold white-on-orange
                 text is listed separately as "decided: Ryan's bright orange" and not counted as failed.
     - icon:     a tinted icon against the colour behind it (3:1)
     - tap:      a button, link, field or other tappable control under 44 x 44 px
     - name:     a tappable control with no accessible name (an icon-only button with no label)
     - role:     a tappable control with no role
     - size:     a sentence under 15 px or a short label under 12 px
     - scroll:   the screen scrolls sideways
     - bar:      a bottom bar label that is cut off (phone sizes)
   The day squares of the year calendar on Stats (testid year-day-...) are treated as non-tap display, not as
   controls, so they are never listed under "tap". Ryan's decision (2026-12-12, #999): "Keep small squares, make
   tapping a day optional." The year view is for looking; tapping a month name opens the month view, where days are
   full size and tappable (those month names are 44 px tall and are checked like every other control). To keep that
   honest, a square that is made tappable again (role, tabindex or a link) is listed as a failure, small or not.
   Text over a picture is counted as skipped, not failed (the colour behind it is a photo), and anything
   drawn under another screen (Home under a stack screen) is left out.
   Prints a summary and every failure; exits 1 on any failure. GYM_BASE sets the server (default
   http://localhost:8082). --out writes the full report to a file as well.
"""
import asyncio, json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
BASE = os.environ.get('GYM_BASE', 'http://localhost:8082')
SIZES = {'small': (320, 640), 'narrow': (360, 740), 'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
LABEL_FLOOR = 12

# Every screen of the app, opened the way a person reaches it in the test build (developer tools left out).
SCREENS = [
    ('Home', '/?noAds=1'),
    ('Sign in', '/sign-in?signedOut=1'),
    ('Exercise page', '/workout?exercises=barbell-bench-press,close-grip-dumbbell-press&noAds=1'),
    ('Stats', '/stats?plan=pro&finished=some'),
    ('Profile', '/profile'),
    ('Pick muscle groups', '/pick-exercises?noAds=1'),
    ('Pick exercises', '/pick-exercises?selected=Chest&step=exercises&noAds=1'),
    ('Search exercises', '/search-exercises'),
    ('Leaderboard', '/leaderboard'),
    ('Weight class', '/weight-class'),
    ('Social', '/social'),
    ('Sharing consent', '/consent'),
    ('AI coach', '/ai-coach'),
    ('Workout settings', '/workout-settings'),
    ('History', '/history'),
    ('Menu', '/menu'),
    ('Go Pro', '/go-pro?plan=free'),  # everyone is Pro for now, so /go-pro alone goes Home (GYM-289.1)
    ('Progress photos', '/progress-photos'),
    ('Saved workout', '/saved-workout?id=saved-push-day'),
    ('Edit saved workout', '/saved-workout-edit?id=saved-push-day'),
    ('Ad', '/ad?plan=free'),
]


# ---------------------------------------------------------------- part 1: theme unit tests

def font_size_scan():
    """Every literal fontSize under the label floor in src/ (a component that set its own too-small size)."""
    out = []
    for folder, _, files in os.walk(SRC):
        for name in files:
            if not name.endswith(('.ts', '.tsx')) or name.endswith('.test.ts'):
                continue
            path = os.path.join(folder, name)
            with open(path, encoding='utf-8') as f:
                for n, line in enumerate(f, 1):
                    for m in re.finditer(r'fontSize:\s*(\d+(?:\.\d+)?)\b', line):
                        if float(m.group(1)) < LABEL_FLOOR:
                            out.append(f'{os.path.relpath(path, ROOT)}:{n} fontSize {m.group(1)} is under {LABEL_FLOOR} px')
    return out


def units(times):
    fails, checks, passed_total, small = [], 0, 0, []
    out = tempfile.mkdtemp(prefix='a11y-')
    try:
        config = {
            'compilerOptions': {
                'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
            },
            'files': [os.path.join(SRC, 'constants', 'readability.test.ts')],
        }
        path = os.path.join(out, 'tsconfig.json')
        with open(path, 'w') as f:
            json.dump(config, f)
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', path],
                           capture_output=True, text=True, cwd=ROOT)
        checks += 1
        if r.returncode != 0:
            fails.append('compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
        else:
            test_file = os.path.join(out, 'constants', 'readability.test.js')
            for i in range(times):
                r = subprocess.run(['node', '--test', '--test-reporter=tap', test_file], capture_output=True, text=True, cwd=out)
                passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
                failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
                passed_total += passed
                checks += 1
                if r.returncode != 0 or failed or not passed:
                    fails.append(f'run {i + 1}: {failed} failed\n' + r.stdout[-3000:] + r.stderr[-1000:])
        small = font_size_scan()
        checks += 1
        fails.extend(small)
    finally:
        shutil.rmtree(out, ignore_errors=True)
    print(json.dumps({'checks': checks, 'runs': times, 'unit_tests_passed': passed_total, 'font_sizes_under_floor': len(small), 'failed': len(fails)}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


# ---------------------------------------------------------------- part 2: every screen in a browser

AUDIT = r"""
(labelFloor) => {
  const res = { text: [], icons: [], taps: [], scroll: null, bar: [], skipped: 0, yearSquares: 0 };
  const W = window.innerWidth;
  const rgba = (s) => {
    const m = /rgba?\(([^)]+)\)/.exec(s || '');
    if (!m) return null;
    const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const css = (el) => getComputedStyle(el);
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const s = css(e);
      if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return false;
      if (e.getAttribute('aria-hidden') === 'true') return false;
    }
    return true;
  };
  // Under another screen (a stack screen over Home, for example): its middle is on screen but something
  // that is not part of it is drawn there. Only knowable for elements inside the window.
  const covered = (el) => {
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) return false;
    const top = document.elementFromPoint(x, y);
    return !!top && top !== el && !el.contains(top) && !top.contains(el);
  };
  const opacityOf = (el) => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(css(e).opacity); return o; };
  const disabled = (el) => !!el.closest('[aria-disabled="true"],[disabled]');
  const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  // The colour behind an element: see-through backgrounds laid over the first solid one (black page by default).
  // null when a photo, video or drawing sits behind it.
  const behind = (el) => {
    const box = el.getBoundingClientRect();
    const layers = [];
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const s = css(e);
      if (s.backgroundImage && s.backgroundImage !== 'none') return null;
      if (e !== el) {
        for (const m of e.querySelectorAll('img,canvas,video')) {
          if (m === el || el.contains(m)) continue;
          const r = m.getBoundingClientRect();
          if (r.width > 48 && r.height > 48 && overlaps(r, box) && css(m).filter.indexOf('expo-image-tint') < 0) return null;
        }
      }
      const c = rgba(s.backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    let base = { r: 0, g: 0, b: 0 };
    for (let i = layers.length - 1; i >= 0; i--) {
      const c = layers[i];
      base = { r: c.r * c.a + base.r * (1 - c.a), g: c.g * c.a + base.g * (1 - c.a), b: c.b * c.a + base.b * (1 - c.a) };
    }
    return base;
  };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const mix = (fg, alpha, bg) => ({ r: fg.r * alpha + bg.r * (1 - alpha), g: fg.g * alpha + bg.g * (1 - alpha), b: fg.b * alpha + bg.b * (1 - alpha) });
  const hex = (c) => '#' + [c.r, c.g, c.b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
  const who = (el) => {
    const t = el.closest('[data-testid]');
    const tid = t ? t.getAttribute('data-testid').replace(/\d+/g, '#') : '';
    const words = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return (tid ? tid + ' ' : '') + (words ? '"' + words + '"' : '<' + el.tagName.toLowerCase() + '>');
  };

  // text: size and contrast
  for (const el of document.body.querySelectorAll('*')) {
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'svg', 'SVG'].includes(el.tagName)) continue;
    let own = '';
    for (const n of el.childNodes) if (n.nodeType === 3) own += n.textContent;
    own = own.trim().replace(/\s+/g, ' ');
    if (!own || !visible(el) || covered(el)) continue;
    const s = css(el);
    const px = parseFloat(s.fontSize);
    const weight = parseInt(s.fontWeight, 10) || 400;
    const bold = weight >= 700 || /Bold/i.test(s.fontFamily);
    const words = own.split(' ').length;
    // A sentence is running text in the regular face (type.body, type.small), or any long text. Short
    // semibold or bold text is a label, field name, tag or button (type.label, type.tag): 12 px floor.
    const heavy = weight >= 600 || /SemiBold|Bold|_[6-9]00/i.test(s.fontFamily);
    const sentence = (!heavy && words >= 4 && own.length >= 20) || words >= 10;
    const fg = rgba(s.color);
    const bg = behind(el);
    let cr = null;
    if (bg && fg && !disabled(el)) cr = ratio(mix(fg, fg.a * opacityOf(el), bg), bg);
    if (!bg) res.skipped++;
    const large = px >= 24 || (bold && px >= 18.66);
    // Bold enough for lettering on Ryan's orange: a 700 weight or heavier (SemiBold does not count).
    const strong = weight >= 700 || /_[7-9]00|(?<!Semi)Bold|Black/i.test(s.fontFamily);
    res.text.push({ who: who(el), text: own.slice(0, 60), px, sentence, cr, need: large ? 3 : 4.5, strong,
      fg: fg ? hex(fg) : '', bg: bg ? hex(bg) : 'picture', fgAlpha: fg ? fg.a * opacityOf(el) : 1 });
  }

  // icons: expo-image tints an icon with an SVG flood filter; its colour is the filter's flood-color
  for (const img of document.querySelectorAll('img')) {
    const f = css(img).filter || '';
    const m = /url\("?#([^")]+)"?\)/.exec(f);
    if (!m || !visible(img) || covered(img)) continue;
    const flood = document.querySelector('#' + CSS.escape(m[1]) + ' feFlood');
    if (!flood) continue;
    const c = rgba(css(flood).floodColor) || rgba(flood.getAttribute('flood-color'));
    const bg = behind(img);
    if (!c || !bg || disabled(img)) continue;
    const owner = img.closest('[role],a,button,[data-testid]') || img;
    res.icons.push({ who: who(owner), cr: ratio(mix(c, c.a * opacityOf(img), bg), bg), fg: hex(c), bg: hex(bg) });
  }

  // tappable controls: size, name, role
  const ROLES = ['button', 'link', 'checkbox', 'radio', 'switch', 'tab', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'option', 'slider', 'combobox', 'spinbutton', 'searchbox', 'textbox'];
  const NATIVE = ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'];
  for (const el of document.body.querySelectorAll('*')) {
    const role = el.getAttribute('role');
    const tab = el.getAttribute('tabindex');
    const native = NATIVE.includes(el.tagName) && !(el.tagName === 'INPUT' && el.type === 'hidden') && !(el.tagName === 'A' && !el.hasAttribute('href'));
    const interactive = native || ROLES.includes(role) || (tab !== null && +tab >= 0);
    // Year calendar squares: display only (Ryan, 2026-12-12). Counted, never listed as a small tap target; but if one
    // is made interactive again it is reported as a tap target so it cannot hide there.
    if ((el.getAttribute('data-testid') || '').startsWith('year-day-') && !(el.getAttribute('data-testid') || '').endsWith('-two')) {
      if (!interactive) { if (visible(el)) res.yearSquares++; continue; }
    }
    if (!interactive || !visible(el) || covered(el)) continue;
    if (role === 'presentation' || role === 'none') continue;
    const s = css(el);
    if (s.display === 'inline' && el.parentElement && /\S/.test(el.parentElement.textContent.replace(el.textContent, ''))) continue; // a link inside a sentence
    const scrolls = ['auto', 'scroll'].includes(s.overflowY) || ['auto', 'scroll'].includes(s.overflowX);
    if (scrolls && !role && !native) continue; // a scrolling area that takes keyboard focus, not a control
    const r = el.getBoundingClientRect();
    let name = (el.getAttribute('aria-label') || '').trim();
    if (!name && el.getAttribute('aria-labelledby')) name = el.getAttribute('aria-labelledby').split(' ').map((id) => (document.getElementById(id) || {}).textContent || '').join(' ').trim();
    if (!name) name = (el.innerText || '').trim();
    if (!name) name = (el.getAttribute('title') || el.getAttribute('placeholder') || '').trim();
    if (!name) { const i = el.querySelector('img[alt]'); if (i) name = i.getAttribute('alt').trim(); }
    if (!name && el.id) { const l = document.querySelector('label[for="' + CSS.escape(el.id) + '"]'); if (l) name = l.textContent.trim(); }
    res.taps.push({ who: who(el), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10,
      named: !!name, role: native || !!role });
  }

  // sideways scroll
  const de = document.documentElement;
  const widest = Math.max(de.scrollWidth, document.body.scrollWidth);
  let over = null;
  if (widest > W + 1) {
    for (const el of document.body.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.right > W + 1 && visible(el)) { over = who(el) + ' reaches ' + Math.round(r.right) + ' px'; break; }
    }
  }
  res.scroll = widest > W + 1 ? { widest, over } : null;

  // bottom bar labels on one line, not cut off
  for (const b of document.querySelectorAll('[data-testid^="main-"]')) {
    if (!visible(b)) continue;
    for (const t of b.querySelectorAll('div,span')) {
      let own = '';
      for (const n of t.childNodes) if (n.nodeType === 3) own += n.textContent;
      if (!own.trim()) continue;
      const cut = t.scrollWidth > t.clientWidth + 1;
      const lines = Math.round(t.getBoundingClientRect().height / (parseFloat(css(t).lineHeight) || parseFloat(css(t).fontSize) * 1.2));
      res.bar.push({ who: b.getAttribute('data-testid'), text: own.trim(), cut, lines, w: Math.round(t.clientWidth), need: t.scrollWidth });
    }
  }
  return res;
}
"""


# Ryan's decision (CLAUDE.md, Look): white lettering on the bright orange #FF7A1A, chosen over a deeper,
# higher-contrast orange, with the lettering kept bold. It measures about 2.6:1, under WCAG AA, so the check
# lists it on its own as "decided: Ryan's bright orange" and does not count it as failed; it fails only
# when that lettering is not bold.
DECIDED_FG, DECIDED_BG = '#ffffff', '#ff7a1a'


def decided_white_on_orange(t):
    return t['fg'] == DECIDED_FG and t['bg'] == DECIDED_BG and t.get('fgAlpha', 1) >= 0.99


async def audit(sizes, out_file):
    from playwright.async_api import async_playwright
    issues = {}   # (kind, screen, who) -> {detail, sizes}
    decided = {}  # (screen, who) -> {detail, sizes}: white on #FF7A1A, Ryan's decided exception
    checks = 0
    skipped = 0
    year_squares = 0
    seen = {'text': 0, 'icons': 0, 'controls': 0}
    seen_screens = []

    def add(kind, screen, who_, detail, size):
        key = (kind, screen, who_)
        if key not in issues:
            issues[key] = {'detail': detail, 'sizes': []}
        if size not in issues[key]['sizes']:
            issues[key]['sizes'].append(size)

    async with async_playwright() as p:
        try:
            browser = await p.chromium.launch(args=['--no-sandbox'])
        except Exception:
            browser = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for size in sizes:
            w, h = SIZES[size]
            ctx = await browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)
            page = await ctx.new_page()
            for screen, path in SCREENS:
                try:
                    await page.goto(BASE + path, wait_until='networkidle', timeout=30000)
                except Exception as e:  # noqa: BLE001
                    add('load', screen, path, f'did not load: {str(e).splitlines()[0][:120]}', size)
                    continue
                await page.wait_for_timeout(1500)
                landed = await page.evaluate('location.pathname')
                if screen not in seen_screens:
                    seen_screens.append(screen)
                r = await page.evaluate(AUDIT, LABEL_FLOOR)
                skipped += r['skipped']
                year_squares += r['yearSquares']
                seen['text'] += len(r['text']); seen['icons'] += len(r['icons']); seen['controls'] += len(r['taps'])
                for t in r['text']:
                    checks += 2
                    floor = 15 if t['sentence'] else LABEL_FLOOR
                    if t['px'] < floor - 0.01:
                        add('size', screen, t['who'], f"{t['px']:g} px {'sentence' if t['sentence'] else 'label'} (needs {floor} px): {t['text']!r}", size)
                    if t['cr'] is not None and t['cr'] < t['need'] - 0.005:
                        detail = f"{t['cr']:.2f}:1, needs {t['need']}:1 ({t['fg']} on {t['bg']}, {t['px']:g} px)"
                        if decided_white_on_orange(t):
                            # Ryan's decision (CLAUDE.md, Look): white lettering on the bright orange, kept bold.
                            # Listed on its own, not counted as failed, as long as it is bold.
                            checks += 1
                            if t['strong']:
                                decided.setdefault((screen, t['who']), {'detail': detail, 'sizes': []})
                                if size not in decided[(screen, t['who'])]['sizes']:
                                    decided[(screen, t['who'])]['sizes'].append(size)
                            else:
                                add('notbold', screen, t['who'], f"white on Ryan's orange is not bold: {detail}", size)
                        else:
                            add('contrast', screen, t['who'], detail, size)
                for i in r['icons']:
                    checks += 1
                    if i['cr'] < 3 - 0.005:
                        add('icon', screen, i['who'], f"icon {i['cr']:.2f}:1, needs 3:1 ({i['fg']} on {i['bg']})", size)
                for t in r['taps']:
                    checks += 3
                    if t['w'] < 43.5 or t['h'] < 43.5:
                        add('tap', screen, t['who'], f"{t['w']:g} x {t['h']:g} px (needs 44 x 44)", size)
                    if not t['named']:
                        add('name', screen, t['who'], 'tappable with no accessible name', size)
                    if not t['role']:
                        add('role', screen, t['who'], 'tappable with no role', size)
                checks += 1
                if r['scroll']:
                    add('scroll', screen, path, f"page is {r['scroll']['widest']} px wide at {w} px ({r['scroll']['over']})", size)
                if size in ('small', 'narrow', 'phone'):
                    for b in r['bar']:
                        checks += 1
                        if b['cut'] or b['lines'] > 1:
                            add('bar', screen, b['who'], f"bottom bar label {b['text']!r} is cut off or wraps ({b['w']} px wide, needs {b['need']} px)", size)
                if landed.rstrip('/') != path.split('?')[0].rstrip('/') and path.split('?')[0] != '/':
                    add('load', screen, path, f'opened {landed} instead', size)
            await ctx.close()
        await browser.close()

    kinds = ['contrast', 'notbold', 'icon', 'tap', 'name', 'role', 'size', 'scroll', 'bar', 'load']
    counts = {k: sum(1 for key in issues if key[0] == k) for k in kinds}
    lines = []
    for k in kinds:
        rows = sorted((key, v) for key, v in issues.items() if key[0] == k)
        if not rows:
            continue
        lines.append(f'== {k}: {len(rows)}')
        for (kind, screen, who_), v in rows:
            lines.append(f"FAIL {kind} | {screen} | {who_} | {v['detail']} | {','.join(v['sizes'])}")
    if decided:
        lines.append(f"== decided: Ryan's bright orange (white bold lettering on #FF7A1A, not counted as failed): {len(decided)}")
        for (screen, who_), v in sorted(decided.items()):
            lines.append(f"DECIDED white-on-orange | {screen} | {who_} | {v['detail']}, bold | {','.join(v['sizes'])}")
    summary = {'checks': checks, 'screens': len(seen_screens), 'sizes': sizes, 'texts_seen': seen['text'],
               'icons_seen': seen['icons'], 'controls_seen': seen['controls'], 'text_over_pictures_skipped': skipped, 'year_squares_display_only': year_squares,
               **counts, 'decided_white_on_orange': len(decided), 'failed': sum(counts.values())}
    report = '\n'.join(lines + [json.dumps(summary)])
    if out_file:
        os.makedirs(os.path.dirname(os.path.abspath(out_file)), exist_ok=True)
        with open(out_file, 'w') as f:
            f.write(report + '\n')
    # The summary goes first and last: the proof workflow keeps only the end of the output.
    print(json.dumps(summary))
    print(report)
    sys.exit(1 if summary['failed'] else 0)


def main():
    args = sys.argv[1:]
    out_file = None
    if '--out' in args:
        i = args.index('--out')
        out_file = args[i + 1]
        del args[i:i + 2]
    if not args or args[0] == 'units':
        times = int(args[1]) if len(args) > 1 else 10
        units(times)
        return
    bad = [a for a in args if a not in SIZES]
    if bad:
        print(f'unknown size(s) {bad}; use units or any of {list(SIZES)}')
        sys.exit(2)
    asyncio.run(audit(args, out_file))


if __name__ == '__main__':
    main()
