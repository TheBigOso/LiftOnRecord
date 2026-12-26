"""Finish workout shows on the last exercise only (Ryan, 2026-12-26, GYM-374), so the checks go there to press it.

    await to_last_exercise(pg)    presses Next until Finish workout shows
    await workout_going(pg)       True when Finish workout shows on the last exercise; comes back to where it was
"""
ROOT = '[data-testid="screen-5"]'


def _seen(pg, tid):
    return pg.locator(f'{ROOT} [data-testid="{tid}"]').locator('visible=true')


async def to_last_exercise(pg, most=12):
    """How many times Next was pressed. A single exercise has no Next, so nothing happens there."""
    for pressed in range(most):
        if await _seen(pg, 'finish-workout').count() or not await _seen(pg, 'strip-next').count():
            return pressed
        await _seen(pg, 'strip-next').first.click()
        await pg.wait_for_timeout(250)
    return most


async def workout_going(pg):
    pressed = await to_last_exercise(pg)
    going = await _seen(pg, 'finish-workout').count() > 0
    for _ in range(pressed):
        await _seen(pg, 'strip-previous').first.click()
        await pg.wait_for_timeout(250)
    return going
