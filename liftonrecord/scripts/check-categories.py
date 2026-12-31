"""Checks the extra categories (GYM-418) in a real browser: the folded tiles, the lists, the filter and the search words.

Build a TEST build and serve it first (see check-your-workout.py), then once per size:
    GYM_BASE=http://localhost:8102 python3 scripts/check-categories.py phone [folder for screenshots]
"""
import json, os, re, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (1024, 768), 'desktop': (1440, 900)}
size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
HERE = os.path.dirname(os.path.abspath(__file__))
LISTS = json.load(open(os.path.join(HERE, '..', 'src', 'data', 'exercise-categories.json')))
P = '[data-testid="screen-4"] '
T = lambda t: f'{P}[data-testid="{t}"]'
fails = []; checks = 0
def ok(good, message):
    global checks; checks += 1
    if not good: fails.append(message)

with sync_playwright() as p:
    page = p.chromium.launch(channel='chrome', args=['--no-sandbox']).new_page(viewport=dict(zip(('width', 'height'), SIZES[size])))
    page.set_default_timeout(8000)
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    def shot(name, target=None):
        if not SHOTS: return
        os.makedirs(SHOTS, exist_ok=True); page.wait_for_timeout(400)
        if target: page.locator(T(target)).scroll_into_view_if_needed(); page.wait_for_timeout(200)
        page.screenshot(path=f'{SHOTS}/{name}-{size}.png')
    def go(query): page.goto(f'{BASE}/pick-exercises?pickFirst=on&noAds=1&{query}', wait_until='networkidle'); page.wait_for_timeout(400)
    rows = lambda: page.locator(P + '[data-testid^="ex-pick-"]')
    ids = lambda: [r.get_attribute('data-testid').removeprefix('ex-pick-') for r in rows().all()]
    left = lambda: len(ids()) + (int(re.search(r'\((\d+) left', page.inner_text(T('show-more')))[1]) if page.locator(T('show-more')).count() else 0)
    tiles = lambda: page.locator(P + '[data-testid^="group-"]').count()

    page.goto(f'{BASE}/muscle-group?noAds=1', wait_until='networkidle'); page.wait_for_timeout(400); P = '[data-testid="screen-14"] '
    ok(tiles() == 9, f'{tiles()} tiles while folded'); shot('1-folded', 'more-categories')
    page.click(T('more-categories')); ok(tiles() == 16, f'{tiles()} tiles while open'); shot('2-open', 'more-categories')
    for tile in page.locator(P + '[data-testid^="group-"]').all():
        box = tile.bounding_box(); ok(box['x'] >= 0 and box['x'] + box['width'] <= SIZES[size][0], 'a tile runs off the page')
        ok(tile.evaluate('e => [...e.querySelectorAll("*")].every(c => c.scrollWidth <= c.clientWidth + 1)'), f"{tile.get_attribute('aria-label')}: the name does not fit")
    page.click(T('group-Yoga')); page.click(T('more-categories'))
    ok(tiles() == 10 and page.locator(T('group-Yoga')).count() == 1, 'a chosen category is hidden when folded')

    P = '[data-testid="screen-4"] '
    for category, wanted in LISTS.items():
        go('step=exercises&selected=' + category.replace(' ', '%20'))
        ok(set(ids()) <= set(wanted) and len(ids()) > 0, f'{category}: other exercises are listed')
        ok(abs(left() - len(wanted)) <= 3, f'{category}: {left()} listed, {len(wanted)} sorted')
        if category in ('Strongman', 'Calisthenics'): shot('3-' + category.lower())

    # Picking one adds its muscle group to the day and keeps the category.
    go('step=exercises&selected=Calisthenics'); rows().first.click(); page.wait_for_timeout(300)
    line = page.get_attribute('[data-testid="change-muscles"]', 'aria-label') or ''; ok('Calisthenics and ' in line, f'the day reads {line!r}')
    # The filter lists all 16, and one of the new ones narrows the list.
    go('step=exercises'); page.click(T('filters-toggle')); page.click(T('filter-groups'))
    ok(page.locator(P + '[data-testid^="filter-group-"]').count() >= 17, 'the filter misses a category'); shot('4-filter')
    page.click(T('filter-group-Strongman')); page.wait_for_timeout(300); ok(set(ids()) <= set(LISTS['Strongman']), 'the filter lists other exercises')
    # The category name works as a search word.
    for word, category in (('strongman', 'Strongman'), ('calisthenics', 'Calisthenics'), ('yoga', 'Yoga'), ('plyo', 'Plyometrics'), ('jump rope', 'Jump rope')):
        go('step=exercises'); page.fill(T('find-exercise'), word); page.wait_for_timeout(400)
        ok(left() >= len(LISTS[category]) - 3, f'{word}: {left()} found')
    page.goto(f'{BASE}/search-exercises?selected=Strongman', wait_until='networkidle')
    ok('Strongman' in page.inner_text('[data-testid="sa-groups-text"]'), 'Search all exercises lost the category')
    ok(not errors, f'page errors {errors[:2]}')
print(f'{size}: {checks} checks, {len(fails)} failures'); print('\n'.join(fails)); sys.exit(bool(fails))
