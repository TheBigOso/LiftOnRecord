"""Shared browser check for the muscle group pictures on the group tiles (GYM-236).

Used by check-home.py, check-pick.py, check-top50.py and check-group-pictures.py. For each of the nine tiles inside
`root` (Home is screen-3, Pick exercises is screen-4) it checks that:
  - the tile's picture has loaded (an <img> with a real size) and the picture file has the app's orange in it,
  - the picture is big enough to read at phone size (at least 40 by 60 px) and sits inside its tile,
  - the picture is decoration: inside an aria-hidden box, with no alt text, and the tile's accessible name is
    still the group's name,
  - the picture does not sit under the star or, on a selected tile, under the tick,
  - the nine pictures are nine different files.
"""

TILE_JS = r"""
async ([root, groups]) => {
  const out = [];
  const scopes = [...document.querySelectorAll(root)].filter(e => e.getClientRects().length > 0);
  const scope = scopes.length ? scopes[scopes.length - 1] : null;
  out.push([!!scope, `no ${root} on the page`]);
  if (!scope) return out;
  const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const srcs = [];
  for (const g of groups) {
    const tile = scope.querySelector(`[data-testid="group-${g}"]`);
    const box = scope.querySelector(`[data-testid="muscle-picture-${g}"]`);
    const img = box && box.querySelector('img');
    out.push([!!tile, `${g}: no tile`]);
    out.push([!!img && img.complete && img.naturalWidth > 0, `${g}: picture not loaded`]);
    if (!tile || !box || !img) continue;
    const t = tile.getBoundingClientRect(), b = box.getBoundingClientRect();
    out.push([b.width >= 40 && b.height >= 60, `${g}: picture is ${Math.round(b.width)} x ${Math.round(b.height)} px, smaller than 40 x 60`]);
    out.push([b.left >= t.left - 1 && b.right <= t.right + 1 && b.top >= t.top - 1 && b.bottom <= t.bottom + 1, `${g}: picture spills out of its tile`]);
    out.push([!!box.closest('[aria-hidden="true"]'), `${g}: picture is not hidden from screen readers`]);
    out.push([!img.getAttribute('alt'), `${g}: picture has its own text ${JSON.stringify(img.getAttribute('alt'))}`]);
    out.push([tile.getAttribute('aria-label') === g, `${g}: tile's name is ${JSON.stringify(tile.getAttribute('aria-label'))}`]);
    out.push([tile.innerText.trim().includes(g), `${g}: tile no longer shows its name`]);
    const star = scope.querySelector(`[data-testid="star-${g}"]`);
    out.push([!!star, `${g}: no star`]);
    if (star) {
      const icon = star.querySelector('img, svg, canvas') || star;
      out.push([overlap(icon.getBoundingClientRect(), b) < 4, `${g}: the star sits on the picture`]);
    }
    if (tile.getAttribute('aria-checked') === 'true') {
      const tick = [...tile.querySelectorAll('div')].find(d => d.innerText.trim() === '✓' && d.getBoundingClientRect().width <= 32);
      out.push([!!tick, `${g}: selected tile has no tick`]);
      if (tick) out.push([overlap(tick.getBoundingClientRect(), b) < 4, `${g}: the tick sits on the picture`]);
    }
    const src = img.currentSrc || img.src;
    srcs.push(src);
    let svg = '';
    try { svg = await (await fetch(src)).text(); } catch (e) { svg = ''; }
    out.push([/#ff7a1a/i.test(svg), `${g}: picture has no orange area`]);
  }
  out.push([new Set(srcs).size === groups.length, `the pictures repeat: ${new Set(srcs).size} different of ${groups.length}`]);
  return out;
}
"""


async def wait_pictures(pg, root, groups, wait=6000):
    """Waits until every tile picture inside root has loaded, or the time runs out."""
    js = """([root, groups]) => { const s = [...document.querySelectorAll(root)].filter(e => e.getClientRects().length > 0).pop();
        return !!s && groups.every(g => { const i = s.querySelector(`[data-testid="muscle-picture-${g}"] img`); return !!i && i.complete && i.naturalWidth > 0; }); }"""
    waited = 0
    while waited < wait:
        if await pg.evaluate(js, [root, groups]):
            return True
        await pg.wait_for_timeout(150)
        waited += 150
    return False


async def check_tile_pictures(pg, root, groups, ok, label):
    """Runs every picture check on the tiles inside root and records each with ok(cond, msg)."""
    await wait_pictures(pg, root, groups)
    results = await pg.evaluate(TILE_JS, [root, groups])
    for cond, msg in results:
        ok(cond, f'{label} {msg}')
    return all(cond for cond, _ in results)
