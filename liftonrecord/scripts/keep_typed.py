"""For check scripts that type any weight: answers "Keep it" when the app asks about one far off last time (GYM-917)."""


async def keep_typed(pg, pressed=''):
    """After pressing `pressed`, a set's Done or Log weight. Any other button is not asked about."""
    if 'set-done-' not in pressed and 'log-weight' not in pressed:
        return
    await pg.wait_for_timeout(60)
    keep = pg.locator('[data-testid^="set-keep-"], [data-testid="weight-keep"]').locator('visible=true')
    if await keep.count():
        await keep.last.click()
        await pg.wait_for_timeout(250)
