"""Readability and tap target audit of every screen (GYM-255), in a real browser.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 9170
Then run, with the sizes to check (phone by default):
    GYM_BASE=http://localhost:9170 python3 scripts/check-a11y.py phone tablet desktop
Options:
    --report <file.md>   also write a readable report (every failure, grouped by screen)
    --only <path>        check one screen path only, such as /stats

Every screen in src/shell/routes.ts must appear in SCREENS below. The script reads routes.ts and fails
if a screen is missing, so a screen added later cannot quietly slip out of the audit.

What it checks, on the screen on top and the frame around it (bar, rail, side menu, top bar):
- text contrast against the colour behind it: 4.5:1 for normal text, 3:1 for large text
  (24 px and up, or 18.66 px and up in a bold face). Placeholder text in empty fields too.
- icons (pictures 40 px or smaller): the icon's tint colour (or, untinted, its strongest pixel) against
  the colour behind it, 3:1.
- every tappable control (button, link, tab, checkbox, switch, radio, field) at least 44 x 44 px.
- every tappable control has a role and an accessible name (its text or an aria-label).
- text size: any run longer than 20 characters at least 15 px (body text), short labels and
  capital-letter headings at least 12 px.
Disabled controls are left out of the contrast checks (WCAG exempts them).
Text drawn over a picture or a gradient cannot be measured from the page and is listed as skipped.
Prints JSON with the number of checks and every failure; exits 1 when anything failed.
"""
import asyncio
import io
import json
import os
import sys

from PIL import Image
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:9170')
SIZES = {'phone': (390, 844), 'narrow': (360, 740), 'tablet': (820, 1180), 'desktop': (1440, 900)}

# Every screen, with the address that shows it and the screen number on its root (testID screen-<n>).
# The query strings are the test build's switches (see src/state/session.ts): a workout in progress,
# no ads, a picked muscle group and so on, so each screen shows its real content.
# The fifth part is the testIDs to tap after the screen loads, for the parts that only open on a tap
# (a day of the week calendar, an opened workout idea, the Edit page of a saved workout).
SCREENS = [
    ('Sign in', '/sign-in', '', '1', []),
    ('Free plan ad', '/ad', '', '2', []),
    ('Go Pro', '/go-pro', '', '2a', []),
    # Home holds the week calendar (GYM-272) and Today's plan (GYM-273).
    ('Home', '/', '?noAds=1', '3', []),
    ('Home, workout in progress', '/', '?workout=1&noAds=1', '3', []),
    ('Home, a day of the week opened', '/', '?noAds=1', '3', ['week-day-0']),
    ('Home, unfinished workout', '/', '?unfinished=1&noAds=1', '3', []),
    ('Workout history', '/history', '?noAds=1', '3a', []),
    ('Workout history, week by week', '/history', '?noAds=1', '3a', ['history-mode-weeks']),
    # The groups step holds Workout ideas (GYM-909) and Give me a workout.
    ('Pick exercises, groups', '/pick-exercises', '?noAds=1', '4', []),
    ('Pick exercises, a workout idea opened', '/pick-exercises', '?noAds=1', '4', ['ideas-show-all', 'idea-see-dumbbell-full-body-basics']),
    ('Pick exercises, exercises', '/pick-exercises', '?selected=Chest&step=exercises&noAds=1', '4', []),
    ('Pick exercises, your workout', '/pick-exercises', '?selected=Chest&step=workout&noAds=1&yourWorkout=on', '4', []),
    ('Search all exercises', '/search-exercises', '?noAds=1', '4a', []),
    ('Saved workout', '/saved-workout', '?id=saved-push-day&noAds=1', '4b', []),
    ('Edit workout', '/saved-workout', '?id=saved-push-day&noAds=1', '4c', ['saved-edit']),
    # The Workout screen holds the set logger with the suggested weight (GYM-282).
    ('Workout (Exercise page)', '/workout', '?workout=1&noAds=1', '5', []),
    ('Workout, no last time', '/workout', '?exercises=close-grip-dumbbell-press&noAds=1', '5', []),
    ('Stats', '/stats', '?workout=1&noAds=1', '6', []),
    ('Leaderboard', '/leaderboard', '?noAds=1', '7', []),
    ('Weight class', '/weight-class', '?noAds=1', '7a', []),
    ('Social', '/social', '?noAds=1', '8', []),
    ('Consent', '/consent', '?noAds=1', '8a', []),
    ('Profile', '/profile', '?noAds=1', '9', []),
    ('Progress photos', '/progress-photos', '?noAds=1&plan=pro', '9a', []),
    ('AI coach', '/ai-coach', '?noAds=1', '10', []),
    # The Muscle group page (GYM-308), and every exercise listed (Next with nothing picked, GYM-372).
    ('Muscle group', '/muscle-group', '?noAds=1', '14', []),
    ('Pick exercises, every exercise', '/pick-exercises', '?noAds=1&step=exercises', '4', ['filters-toggle']),
    ('Workout settings', '/workout-settings', '?noAds=1', '11', []),
    ('Developer panel', '/developer', '?noAds=1&developer=1', '12', []),
    ('Menu', '/menu', '?noAds=1', '13', []),
]

ROUTES_TS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'shell', 'routes.ts')


def missing_screens():
    """Screen numbers in src/shell/routes.ts that no entry of SCREENS covers."""
    try:
        with open(ROUTES_TS) as fh:
            source = fh.read()
    except OSError as exc:
        return [f'cannot read {ROUTES_TS}: {exc}']
    import re
    found = {}
    for block in re.finditer(r"number:\s*'([^']+)'(.{0,200}?)name:\s*'([^']+)'", source, re.S):
        found[block.group(1)] = block.group(3)
    covered = {entry[3] for entry in SCREENS}
    return [f'screen {n} ({name}) is in routes.ts but not in check-a11y.py' for n, name in sorted(found.items()) if n not in covered]

FRAME = ['top-bar', 'bottom-bar', 'rail', 'side-menu']

AUDIT_JS = r"""
({root, frame}) => {
  const parse = (c) => {
    const m = c && c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  };
  const over = (top, under) => {
    const a = top[3];
    return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat([1]);
  };
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

  // The colour behind an element: every background from the page down to it, blended in order.
  // Elements drawn on top through absolute positioning are judged by their own ancestors, which is
  // how react-native-web builds sheets, bars and cards. A picture or gradient on the way makes it unknown.
  const behind = (el) => {
    const chain = [];
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) chain.push(e);
    let bg = [0, 0, 0, 1];
    let unknown = false;
    let opacity = 1;
    for (let i = chain.length - 1; i >= 0; i--) {
      const cs = getComputedStyle(chain[i]);
      opacity *= parseFloat(cs.opacity || '1');
      if (cs.backgroundImage && cs.backgroundImage !== 'none') unknown = true;
      if (chain[i].tagName === 'IMG' || chain[i].tagName === 'VIDEO' || chain[i].tagName === 'CANVAS') unknown = true;
      const c = parse(cs.backgroundColor);
      if (c && c[3] > 0 && i > 0) {
        // Opacity of an ancestor fades its own background into what is behind it.
        const faded = [c[0], c[1], c[2], c[3] * opacity];
        bg = over(faded, bg);
      }
    }
    return { bg, unknown, opacity };
  };
  // A sibling picture under this element (an absolutely placed video or poster) also makes it unknown.
  const overPicture = (el) => {
    const r = el.getBoundingClientRect();
    for (let e = el.parentElement, n = 0; e && n < 6; e = e.parentElement, n++) {
      for (const m of e.querySelectorAll(':scope > img, :scope > video, :scope > canvas, :scope > div > img, :scope > div > video')) {
        if (m.contains(el)) continue;
        const q = m.getBoundingClientRect();
        if (q.width > 80 && q.height > 80 && q.left <= r.left && q.right >= r.right && q.top <= r.top && q.bottom >= r.bottom) return true;
      }
    }
    return false;
  };
  const disabled = (el) => !!el.closest('[aria-disabled="true"],[disabled]');
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    if (el.closest('[aria-hidden="true"]')) return false;
    if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
    return true;
  };
  const label = (el) => {
    const id = el.getAttribute('data-testid');
    const name = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return (id ? id + ' ' : '') + (name ? '"' + name + '"' : '<' + el.tagName.toLowerCase() + '>');
  };

  const roots = [];
  const screens = [...document.querySelectorAll('[data-testid="screen-' + root + '"]')].filter(shown);
  if (screens.length) roots.push(screens[screens.length - 1]);
  for (const f of frame) for (const e of document.querySelectorAll('[data-testid="' + f + '"]')) if (shown(e) && !roots.some((r) => r.contains(e))) roots.push(e);
  if (!roots.length) return { error: 'no screen-' + root + ' on the page' };

  const out = { text: [], icons: [], iconsBad: [], targets: [], names: [], sizes: [], skipped: [], counts: { text: 0, icons: 0, targets: 0 } };
  const seen = new Set();
  let iconId = 0;

  for (const r of roots) {
    // Text: every element with its own words.
    for (const el of r.querySelectorAll('*')) {
      if (seen.has(el)) continue;
      seen.add(el);
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
      const isField = (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && el.type !== 'hidden' && el.type !== 'checkbox';
      if (!own && !isField) continue;
      if (!shown(el)) continue;
      const cs = getComputedStyle(el);
      const size = parseFloat(cs.fontSize);
      const weight = parseInt(cs.fontWeight, 10) || 400;
      const fam = cs.fontFamily || '';
      const bold = weight >= 700 || /Bold/.test(fam);
      const large = size >= 24 || (size >= 18.66 && bold);
      const words = own || el.value || el.getAttribute('placeholder') || '';
      out.counts.text++;
      // Capital-letter headings and tags are labels, however long.
      const caps = cs.textTransform === 'uppercase' || words === words.toUpperCase();
      if (words.length > 20 && size < 15 && !caps) out.sizes.push({ el: label(el), size, words: words.slice(0, 50), rule: 'body text under 15 px' });
      else if (size < 12) out.sizes.push({ el: label(el), size, words: words.slice(0, 50), rule: 'label under 12 px' });
      if (disabled(el)) continue;
      const b = behind(el);
      if (b.unknown || overPicture(el)) { out.skipped.push({ el: label(el), why: 'over a picture or gradient' }); continue; }
      const check = (colour, what) => {
        let fg = parse(colour);
        if (!fg) return;
        fg = [fg[0], fg[1], fg[2], fg[3] * b.opacity];
        const fgOnBg = over(fg, b.bg);
        const need = large ? 3 : 4.5;
        const got = ratio(fgOnBg, b.bg);
        if (got + 0.005 < need) out.text.push({ el: label(el), what, fg: hex(fgOnBg), bg: hex(b.bg), ratio: Math.round(got * 100) / 100, need, size });
      };
      if (own || (isField && el.value)) check(cs.color, own ? 'text' : 'field text');
      if (isField && !el.value && el.getAttribute('placeholder')) check(getComputedStyle(el, '::placeholder').color, 'placeholder');
    }
    // Icons: small pictures (40 px or smaller; photo thumbnails are bigger and not icons).
    // expo-image tints an icon with an SVG filter (feFlood): that colour is the icon colour.
    // An icon without a tint is measured from a screenshot by the caller.
    for (const el of r.querySelectorAll('img, svg')) {
      if (el.closest('defs') || el.getAttribute('width') === '0') continue;
      if (!shown(el)) continue;
      const q = el.getBoundingClientRect();
      if (q.width > 40 || q.height > 40 || q.width < 6) continue;
      if (disabled(el)) continue;
      const b = behind(el.parentElement || el);
      const host = el.closest('[role],a,button') || el.parentElement;
      let tint = null;
      const filter = getComputedStyle(el).filter || '';
      const m = filter.match(/url\("?#([^")]+)"?\)/);
      if (m) {
        const flood = document.getElementById(m[1]);
        const fe = flood && (flood.tagName.toLowerCase() === 'feflood' ? flood : flood.querySelector('feFlood, feflood'));
        if (fe) tint = parse(getComputedStyle(fe).floodColor) || null;
      }
      out.counts.icons++;
      if (tint) {
        if (b.unknown) continue;
        const fg = over([tint[0], tint[1], tint[2], tint[3] * b.opacity], b.bg);
        const got = ratio(fg, b.bg);
        if (got + 0.005 < 3) out.iconsBad.push({ el: label(host), ratio: Math.round(got * 100) / 100, need: 3, fg: hex(fg), bg: hex(b.bg) });
        continue;
      }
      if (b.unknown) continue;
      const id = 'a11y-icon-' + iconId++;
      el.setAttribute('data-a11y-icon', id);
      out.icons.push({ id, el: label(host), bg: b.bg.slice(0, 3) });
    }
    // Tappable controls.
    const sel = '[role=button],[role=link],[role=checkbox],[role=switch],[role=tab],[role=radio],[role=menuitem],a[href],button,input:not([type=hidden]),textarea,select,[tabindex="0"]';
    const all = [...r.querySelectorAll(sel)];
    if (r.matches(sel)) all.push(r);
    for (const el of all) {
      if (!shown(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.pointerEvents === 'none') continue;
      // The scroll views of react-native-web are focusable for keyboard scrolling; they are not controls.
      if (!el.getAttribute('role') && el.tagName === 'DIV' && (cs.overflowY === 'auto' || cs.overflowY === 'scroll' || cs.overflowX === 'auto' || cs.overflowX === 'scroll')) continue;
      out.counts.targets++;
      const q = el.getBoundingClientRect();
      if (q.width + 0.5 < 44 || q.height + 0.5 < 44) out.targets.push({ el: label(el), w: Math.round(q.width), h: Math.round(q.height) });
      const role = el.getAttribute('role') || ({ A: 'link', BUTTON: 'button', INPUT: 'field', TEXTAREA: 'field', SELECT: 'field' })[el.tagName];
      const name = (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.innerText || el.getAttribute('placeholder') || el.getAttribute('title') || '').trim();
      if (!role) out.names.push({ el: label(el), problem: 'no role' });
      if (!name) out.names.push({ el: label(el), problem: 'no accessible name' });
    }
  }
  return out;
};
"""


def contrast(a, b):
    def lum(c):
        def f(v):
            v /= 255
            return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
        return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])
    x, y = lum(a), lum(b)
    return (max(x, y) + 0.05) / (min(x, y) + 0.05)


async def icon_ratio(pg, icon):
    """The strongest colour in the icon's box against the colour behind it."""
    el = await pg.query_selector(f'[data-a11y-icon="{icon["id"]}"]')
    if not el:
        return None
    try:
        await el.scroll_into_view_if_needed(timeout=1500)
        await el.evaluate("e => e.tagName !== 'IMG' || e.complete || new Promise(r => { e.onload = e.onerror = r; setTimeout(r, 1500); })")
        await pg.wait_for_timeout(100)
        png = await el.screenshot(timeout=2000, animations='disabled')
    except Exception:
        return None
    img = Image.open(io.BytesIO(png)).convert('RGB')
    bg = tuple(icon['bg'])
    best = 1.0
    for px in img.getdata():
        r = contrast(px, bg)
        if r > best:
            best = r
    return best


async def tap(pg, testid):
    """Tap a control by its testID, if it is on the page. Scrolls it into view first."""
    for el in reversed(await pg.query_selector_all(f'[data-testid="{testid}"]')):
        if await el.is_visible():
            try:
                await el.scroll_into_view_if_needed(timeout=1500)
                await el.click(timeout=2000)
                await pg.wait_for_timeout(450)
                return True
            except Exception:
                return False
    return False


# The slim app (Ryan, 2026-12-19, GYM-314) switches areas off, so their screens open Home. Nothing here was
# deleted, so every screen is audited with ?slim=off, which puts that switch aside in a test build: the readability
# audit still covers every screen, ready for the day one line in src/slim/slim-loop.ts brings an area back.
# scripts/check-slim.py checks the other side of it: that none of the hidden screens is reachable with the switch on.
async def audit(pg, size, name, path, query, number, out, steps=()):
    if 'slim=' not in path + query:
        query += ('&' if '?' in path + query else '?') + 'slim=off'
    await pg.goto(BASE + path + query, wait_until='networkidle')
    await pg.wait_for_timeout(900)
    for testid in steps:
        if not await tap(pg, testid):
            out.append({'screen': name, 'path': path + query, 'size': size, 'error': f'could not tap {testid}'})
            return
    # Wait for the screen to draw (fonts, lazy panes).
    for _ in range(20):
        if await pg.query_selector(f'[data-testid="screen-{number}"]'):
            break
        await pg.wait_for_timeout(150)
    res = await pg.evaluate(AUDIT_JS, {'root': number, 'frame': FRAME})
    entry = {'screen': name, 'path': path + query, 'size': size}
    if res.get('error'):
        entry['error'] = res['error']
        out.append(entry)
        return
    icons_bad = list(res['iconsBad'])
    for icon in res['icons']:
        got = await icon_ratio(pg, icon)
        if got is not None and got + 0.005 < 3:
            icons_bad.append({'el': icon['el'], 'ratio': round(got, 2), 'need': 3})
    entry.update({
        'counts': res['counts'],
        'text': res['text'],
        'icons': icons_bad,
        'targets': res['targets'],
        'names': res['names'],
        'sizes': res['sizes'],
        'skipped': len(res['skipped']),
    })
    out.append(entry)


def failures(e):
    if e.get('error'):
        return [f"{e['size']} {e['screen']}: {e['error']}"]
    f = []
    for t in e['text']:
        f.append(f"{e['size']} {e['screen']}: contrast {t['ratio']} < {t['need']} ({t['what']} {t['fg']} on {t['bg']}, {t['size']}px) {t['el']}")
    for t in e['icons']:
        f.append(f"{e['size']} {e['screen']}: icon contrast {t['ratio']} < 3 {t['el']}")
    for t in e['targets']:
        f.append(f"{e['size']} {e['screen']}: tap target {t['w']}x{t['h']} < 44x44 {t['el']}")
    for t in e['names']:
        f.append(f"{e['size']} {e['screen']}: {t['problem']} {t['el']}")
    for t in e['sizes']:
        f.append(f"{e['size']} {e['screen']}: {t['rule']} ({t['size']}px) {t['el']} {t['words']!r}")
    return f


def write_report(entries, file):
    lines = ['# Readability and tap target audit (scripts/check-a11y.py)', '']
    totals = {'text': 0, 'icons': 0, 'targets': 0, 'names': 0, 'sizes': 0}
    for e in entries:
        for k in totals:
            totals[k] += len(e.get(k, []))
    lines.append('| Kind | Failures |')
    lines.append('|---|---|')
    names = {'text': 'Text contrast', 'icons': 'Icon contrast', 'targets': 'Tap target under 44 px', 'names': 'Missing role or name', 'sizes': 'Text too small'}
    for k, v in totals.items():
        lines.append(f'| {names[k]} | {v} |')
    lines.append(f'| All | {sum(totals.values())} |')
    lines.append('')
    lines.append('| Size | Screen | Contrast | Icons | Tap size | Name/role | Text size | Skipped (over pictures) |')
    lines.append('|---|---|---|---|---|---|---|---|')
    for e in entries:
        if e.get('error'):
            lines.append(f"| {e['size']} | {e['screen']} | error: {e['error']} | | | | | |")
            continue
        lines.append(f"| {e['size']} | {e['screen']} | {len(e['text'])} | {len(e['icons'])} | {len(e['targets'])} | {len(e['names'])} | {len(e['sizes'])} | {e['skipped']} |")
    lines.append('')
    lines.append('## Every failure')
    lines.append('')
    for e in entries:
        f = failures(e)
        if f:
            lines.append(f"### {e['size']}: {e['screen']} ({e['path']})")
            lines.extend('- ' + x.split(': ', 1)[1] for x in f)
            lines.append('')
    with open(file, 'w') as fh:
        fh.write('\n'.join(lines) + '\n')


async def main():
    args = sys.argv[1:]
    report = None
    only = None
    if '--report' in args:
        i = args.index('--report'); report = args[i + 1]; del args[i:i + 2]
    if '--only' in args:
        i = args.index('--only'); only = args[i + 1]; del args[i:i + 2]
    sizes = [a for a in args if a in SIZES] or ['phone']
    entries = []
    errs = list(missing_screens())
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for size in sizes:
            w, h = SIZES[size]
            pg = await b.new_page(viewport={'width': w, 'height': h})
            pg.on('pageerror', lambda e: errs.append(f'page error: {str(e)[:200]}'))
            for name, path, query, number, steps in SCREENS:
                if only and path != only:
                    continue
                await audit(pg, size, name, path, query, number, entries, steps)
            await pg.close()
        await b.close()
    fails = [x for e in entries for x in failures(e)]
    fails += [str(x) for x in errs]
    checks = sum(e.get('counts', {}).get('text', 0) + e.get('counts', {}).get('icons', 0) + e.get('counts', {}).get('targets', 0) for e in entries)
    if report:
        write_report(entries, report)
    print(json.dumps({'checks': checks, 'failed': len(fails), 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)


asyncio.run(main())
