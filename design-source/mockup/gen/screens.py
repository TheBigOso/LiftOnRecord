import json
from base import *

SAMPLE = '<span class="note">Sample numbers for the mockup</span>'


def sec(title, right='', cls='t2'):
    return f'<div class="row between g12"><h2 class="d {cls}">{title}</h2>{right}</div>'


def exrow(size, key, name, sub, starred=None, to='Player', extra=''):
    s = star(starred, name) if starred is not None else f'<span class="mute" style="display: flex">{ic("next", 20)}</span>'
    return (f'<div class="lrow"><a href="{href(to, size)}" class="row g12 grow">{img(key, "", "thumb", "width: 76px; height: 57px; flex: none")}'
            f'<span class="col grow"><span class="b">{name}</span><span class="sm mute">{sub}</span>{extra}</span></a>{s}</div>')


def kpi(n, l, accent=False):
    a = ' acc' if accent else ''
    return f'<div class="kpi"><span class="n{a}">{n}</span><span class="l">{l}</span></div>'


def bars(vals, labels, h=120, hi=None, lo=None):
    """Literal bar chart. vals scaled between lo and max."""
    mx = max(vals)
    lo = lo if lo is not None else min(vals) * 0.8
    out = [f'<div class="row g8" style="align-items: flex-end; height: {h}px">']
    for i, v in enumerate(vals):
        ph = max(8, round((v - lo) / (mx - lo) * (h - 22)))
        on = ' on' if (hi is None and i == len(vals) - 1) or hi == i else ''
        out.append(f'<div class="col grow g4" style="align-items: center; justify-content: flex-end; height: 100%">'
                   f'<span class="xs b">{v}</span><div class="bar{on}" style="width: 100%; height: {ph}px"></div></div>')
    out.append('</div><div class="row g8">')
    for l in labels:
        out.append(f'<span class="xs mute grow" style="text-align: center">{l}</span>')
    out.append('</div>')
    return ''.join(out)


# ------------------------------------------------------------------ Sign in
def signin_form(size):
    return f"""<form class="col g12" style="width: 100%">
<a href="{href('AdVideo', size)}" class="btn sec">Continue with Apple</a>
<a href="{href('AdVideo', size)}" class="btn sec">Continue with Google</a>
<a href="{href('AdVideo', size)}" class="btn sec">Continue with Facebook</a>
<div class="row g12" style="margin: 6px 0"><div class="line grow"></div><span class="sm mute">or with email</span><div class="line grow"></div></div>
<div class="fld"><label class="lbl" for="em">Email</label><input id="em" class="inp" type="email" placeholder="you@example.com"></div>
<div class="fld"><label class="lbl" for="pw">Password</label><input id="pw" class="inp" type="password" placeholder="Your password"></div>
<div class="row sm" style="min-height: 40px; margin: -4px 0"><span class="m-msg b" role="status" style="display: none; color: #FFA35C; flex: 1; min-width: 0; line-height: 1.25; padding-right: 10px"></span><a href="#" class="acc b m-fgt" onClick="{{{{ mForgot }}}}" style="color: #FF7A1A; padding: 6px 0; margin-left: auto; white-space: nowrap">Forgot password?</a></div>
<a href="{href('AdVideo', size)}" class="btn pri" style="margin-top: 4px">Sign in</a>
<label class="row g12" style="min-height: 44px; cursor: pointer"><input type="checkbox" aria-label="I am 13 or older" style="width: 24px; height: 24px; accent-color: #FF7A1A; color-scheme: dark; flex: none"><span>I am 13 or older</span></label>
<div class="row between sm" style="padding-top: 4px"><a href="{href('ProfileName', size)}" class="acc b" style="color: #FF7A1A">Create account</a><a href="{href('AdVideo', size)}" class="acc b" style="color: #FF7A1A">Email me a sign-in link</a></div>
<div class="col g8" style="margin-top: 8px; padding: 12px; border-radius: 12px; border: 1px dashed #5A5A5A">
<span class="sm b">Test only: removed before release</span>
<span class="xs mute">These skip the ad and open Home. Real users always return to where they were.</span>
<a href="{href('Home', size)}" class="btn quiet s" onClick="{{{{ mNew }}}}" style="border: 1px dashed #5A5A5A">Sign in, new session (test only)</a>
<a href="{href('Home', size)}" class="btn quiet s" onClick="{{{{ mCur }}}}" style="border: 1px dashed #5A5A5A">Sign in, current session (test only)</a>
<span class="xs mute">New session: no workout in progress. Current session: back in your workout.</span></div>
</form>"""


def profile_form(size):
    return f"""<form class="col g12" style="width: 100%" onsubmit="return false">
<span class="mute">2 to 24 characters: letters, numbers, spaces and underscores. We add a number after it so your name is yours alone.</span>
<div class="fld"><label class="lbl" for="pn">Profile name</label><input id="pn" class="inp" type="text" autocomplete="off" autocapitalize="none" placeholder="Your profile name"></div>
<div class="row sm" style="min-height: 40px; margin: -4px 0"><span class="b" role="status" style="color: #FFA35C"></span></div>
<a href="{href('Home', size)}" class="btn pri">Continue</a>
<div class="row sm" style="padding-top: 4px"><a href="{href('Main', size)}" class="acc b" style="color: #FF7A1A">Back to sign in</a></div>
<span class="note">New accounts go straight to Home, with no ad on the first day.</span>
</form>"""


MSCRIPT = """class Component extends DCLogic {
  renderVals() {
    const put = (a, t) => { try { window.localStorage.setItem('gymbro.active', a); if (t) window.localStorage.setItem('gymbro.started', String(t)); else window.localStorage.removeItem('gymbro.started'); if (a === '0') window.localStorage.removeItem('gymbro.pick'); } catch (e) { /* storage not available: Home opens in its default state */ } };
    return {
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      mForgot: (e) => { e.preventDefault(); const f = e.currentTarget.closest('form') || document; const m = f.querySelector('.m-msg'); const em = f.querySelector('#em'); const v = em ? em.value.trim() : ''; if (!m) return; let t = 'Check your email for a link to set a new password.'; let bad = false; if (!v) { t = 'Enter your email first.'; bad = true; } else if (!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v)) { t = 'Enter a correct email address.'; bad = true; } m.textContent = t; m.style.color = bad ? '#FF8A7D' : '#FFA35C'; m.style.display = 'block'; if (bad && em) em.focus(); },
      mNew: (e) => put('0', 0),
      mCur: (e) => { let t = 0; try { t = Number(window.localStorage.getItem('gymbro.started')) || 0; } catch (x) { t = 0; } put('1', t || Date.now()); }
    };
  }
}"""


def main(size, form=None, name='Main', title='Sign in', heading='Sign in'):
    form = form or signin_form
    if size == 'phone':
        body = f"""<div style="position: relative; height: 300px">{img('hero', 'A 3D athlete model pressing dumbbells on a bench, with the working muscles glowing', 'thumb', 'width: 100%; height: 300px; border-radius: 0')}
<div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0) 45%, #000000 100%)"></div>
<div style="position: absolute; left: 20px; bottom: 8px">{wordmark(44)}</div></div>
<div class="col g20" style="padding: 8px 20px 32px">
{('<h1 class="d" style="font-size: 32px">' + heading + '</h1>') if heading != 'Sign in' else "<p class=\"d t2\" style=\"font-weight: 600\">Every exercise, animated in 3D. Log your sets and see what's working.</p>"}
{form(size)}</div>"""
        return page(size, name, title, body, nav=False, script=MSCRIPT)
    lw = 520 if size == 'tablet' else 800
    fw = SIZE[size] - lw
    body = f"""<div class="row" style="align-items: stretch; min-height: {768 if size == 'tablet' else 900}px">
<div style="position: relative; width: {lw}px; flex: none; background: #1B1F27">{img('hero', 'A 3D athlete model pressing dumbbells on a bench, with the working muscles glowing', 'thumb', 'position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 0; object-position: 28% 50%')}
<div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,.9) 100%)"></div>
<div style="position: absolute; left: 40px; top: 36px">{wordmark(44)}</div>
<div class="col g12" style="position: absolute; left: 40px; right: 40px; bottom: 40px">
<p class="d" style="font-size: {44 if size == 'tablet' else 56}px">Every exercise, animated in 3D.</p>
<p style="font-size: 18px; color: #E3E3E3; max-width: 30em">See which muscles work, log your sets in a couple of taps, and watch your numbers move.</p></div></div>
<div class="col g24" style="width: {fw}px; padding: 0 {56 if size == 'tablet' else 110}px; justify-content: center">
<h1 class="d" style="font-size: 40px">{heading}</h1>{form(size)}</div></div>"""
    return page(size, name, title, body, nav=False, script=MSCRIPT)


def profile_name(size):
    return main(size, profile_form, 'ProfileName', 'Pick a profile name', 'Pick a profile name')


# ------------------------------------------------------------------ Home
GROUPS = [('Chest', 'floorpress', True), ('Back', 'gorillarow', True), ('Shoulders', 'ohp', False), ('Arms', 'seatedcurl', False),
          ('Legs', 'frontsquat', False), ('Glutes', 'donkeykick', False), ('Core', 'crunch', False), ('Cardio', 'plankjack', False),
          ('Stretching', 'lyingtwist', False)]


def group_tiles(size, cols):
    out = [f'<div class="grid g12" style="grid-template-columns: repeat({cols}, minmax(0, 1fr))">']
    for n, k, st in GROUPS:
        out.append(f'<div class="card" style="position: relative; overflow: hidden"><a href="{href("Group", size)}" class="col">'
                   f'{img(k, "", "thumb", "width: 100%; aspect-ratio: 4 / 3; border-radius: 0")}'
                   f'<span class="d t3" style="padding: 10px 12px 12px; font-size: 22px; font-weight: 700">{n}</span></a>'
                   f'<div style="position: absolute; top: 4px; right: 4px">{star(st, n)}</div></div>')
    out.append('</div>')
    return ''.join(out)


def today_card(size, live=True):
    html = f"""<section class="card pad col g12" style="border-color: #6B3A12">
<div class="row between g8"><span class="tag hl">Your goal: muscle size</span><a href="{href('Routine', size)}" class="sm b" style="color: #FF7A1A">Change</a></div>
<div class="wip-on col g12"><div class="col g4"><h2 class="wip-h d t2">Workout in progress</h2><span class="wip-s sm mute">You have a workout going. The muscle groups you picked for it are already selected.</span></div>
<a href="{href('Player', size)}" class="btn pri">{ic('play', 20, 1.9, 'currentColor')}Resume workout</a>
<button type="button" class="btn quiet" onClick="{{{{ hStop }}}}" style="border: 1px solid #5A2A2A; color: #FF8A80">{ic('close', 20, 2.4)}<span class="wip-stop">Stop workout</span></button></div>
<div class="wip-off col g12" style="display: none"><div class="col g4"><h2 class="td-h d t2">Build today&#8217;s workout</h2><span class="td-s sm mute">Pick your muscle groups below to build today&#8217;s workout.</span></div>
<a href="{href('Player', size)}" class="hst-a btn pri" onClick="{{{{ hStart }}}}">{ic('play', 20, 1.9, 'currentColor')}Start workout</a>
<button type="button" class="hst-b btn pri" onClick="{{{{ hStartAsk }}}}" style="display: none">{ic('play', 20, 1.9, 'currentColor')}Start workout</button>
<div class="sask col g8" role="alertdialog" aria-label="Add exercises before you start?" style="display: none; padding: 12px; border-radius: 12px; border: 2px solid #FF7A1A; background: #1C1C1C">
<span class="d t2">Add exercises first?</span><span class="sask-s sm mute">You selected Legs. Add exercises for it before you start?</span>
<a href="{href('Group', size)}" class="btn pri" onClick="{{{{ hAddGo }}}}">{ic('plus', 20, 2.4)}Add exercises</a>
<a href="{href('Player', size)}" class="btn sec" onClick="{{{{ hStart }}}}">{ic('play', 20, 1.9, 'currentColor')}Start now</a>
<button type="button" class="btn quiet s" onClick="{{{{ hAskNo }}}}">Cancel</button></div></div>
<span class="wip-msg sm b" role="status" style="display: none; padding: 8px 12px; border-radius: 10px; background: rgba(255,122,26,.12); color: #FFA35C"></span></section>"""
    return html if live else html.replace(' onClick="{{ hStop }}"', '').replace(' onClick="{{ hStart }}"', '').replace(' onClick="{{ hStartAsk }}"', '').replace(' onClick="{{ hAddGo }}"', '').replace(' onClick="{{ hAskNo }}"', '')


def pro_ends_card(size):
    return (f'<section class="card pad col g8" aria-label="Pro is ending" style="border-color: #6B3A12">'
            f'<div class="row g8" style="align-items: center"><span style="display: flex; color: #FF7A1A">{ic("star", 20)}</span><span class="b grow">Pro ends on 14 January. 9 days left.</span></div>'
            f'<span class="sm mute">After that, ads come back and the Pro features lock. Nothing you logged is deleted.</span>'
            f'<button type="button" class="btn sec s">Keep Pro</button><span class="xs mute">Keep Pro opens the App Store, Google Play or web billing.</span>'
            f'<span class="xs mute">Sample: this card only shows in the last 14 days of a cancelled Pro.</span></section>')


def favorites(size):
    return (f'<section class="col g12">{sec("Favorites", "", "t2")}'
            + exrow(size, 'cgpress', 'Close-grip dumbbell press', 'Last: 5 sets, top set 50 lb × 8', True)
            + exrow(size, 'gorillarow', 'Dumbbell gorilla row', 'Not done in 9 days', True) + '</section>')


def recents(size, cards=False):
    items = [('inclinehammer', 'Incline dumbbell hammer press', 'Yesterday', '4 × 8 at 50 lb'), ('pendlayrow', 'Dumbbell Pendlay row', 'Yesterday', '4 × 10 at 60 lb'),
             ('lateralraise', 'Seated dumbbell lateral raise', '3 days ago', '3 × 12 at 20 lb')]
    link = f'<a href="{href("Stats", size)}" class="sm b" style="color: #FF7A1A">All history</a>'
    if not cards:
        return f'<section class="col g12">{sec("Recent workouts", link)}' + ''.join(exrow(size, k, n, f'{w}, {s}') for k, n, w, s in items) + '</section>'
    out = [f'<section class="col g12">{sec("Recent workouts", link)}<div class="grid g12" style="grid-template-columns: repeat(3, minmax(0, 1fr))">']
    for k, n, w, s in items:
        out.append(f'<a href="{href("Player", size)}" class="card col" style="overflow: hidden">{img(k, "", "thumb", "width: 100%; aspect-ratio: 16 / 9; border-radius: 0")}'
                   f'<span class="col g4 pad" style="padding: 12px"><span class="b">{n}</span><span class="sm mute">{w}</span><span class="d t3">{s}</span></span></a>')
    out.append('</div></section>')
    return ''.join(out)


def last_session(size):
    return f"""<section class="card pad col g16">
{sec('Last session', f'<a href="{href("Stats", size)}" class="sm b" style="color: #FF7A1A">See stats</a>', 't3')}
<div class="grid g12" style="grid-template-columns: repeat(3, minmax(0, 1fr))">{kpi('14', 'sets')}{kpi('9,840', 'lb moved')}{kpi('+5 lb', 'press vs last time', True)}</div>
{SAMPLE}</section>"""


HSCRIPT = """class Component extends DCLogic {
  hCount(f) { const g = Array.prototype.slice.call(f.querySelectorAll('input[name="g"]:checked')).map((c) => c.value); f.querySelector('.hg-n').textContent = g.length + (g.length === 1 ? ' muscle group' : ' muscle groups'); f.querySelector('.hg-list').textContent = g.join(', '); }
  hWip(root, on) {
    root.querySelectorAll('.wip-on').forEach((x) => { x.style.display = on ? 'flex' : 'none'; });
    root.querySelectorAll('.wip-off').forEach((x) => { x.style.display = on ? 'none' : 'flex'; });
    root.querySelectorAll('.hgo-a').forEach((x) => { x.style.display = on ? 'none' : 'flex'; });
    root.querySelectorAll('.hgo-b').forEach((x) => { x.style.display = on ? 'flex' : 'none'; });
    if (!on) root.querySelectorAll('.hask').forEach((x) => { x.style.display = 'none'; });
    if (on) root.querySelectorAll('.sask').forEach((x) => { x.style.display = 'none'; });
    root.querySelectorAll('form.hday').forEach((f) => this.hMode(f));
  }
  hMode(f) {
    const g = Array.prototype.slice.call(f.querySelectorAll('input[name="g"]:checked')).map((c) => c.value), n = g.length;
    const names = n < 2 ? (g[0] || '') : g.slice(0, -1).join(', ') + ' and ' + g[n - 1];
    (f.closest('.r') || document).querySelectorAll('.wip-off').forEach((c) => {
      const ask = c.querySelector('.sask'), a = c.querySelector('.hst-a'), b = c.querySelector('.hst-b'); if (!ask || !a || !b) return;
      if (!n) ask.style.display = 'none';
      const open = ask.style.display !== 'none', has = c.getAttribute('data-picks') === '1';
      if (!has) { a.style.display = 'none'; b.style.display = 'none'; ask.style.display = 'none'; return; }
      a.style.display = n ? 'none' : 'flex'; b.style.display = n && !open ? 'flex' : 'none';
      if (n) c.querySelector('.sask-s').textContent = 'You selected ' + names + '. Add exercises for ' + (n === 1 ? 'it' : 'them') + ' before you start?';
    });
  }
  hBoot() {
    if (this.__hBooted) return; this.__hBooted = true;
    setTimeout(() => this.hApply(), 250);
    window.addEventListener('storage', () => this.hApply());
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.hApply(); });
  }
  hApply() {
    {
      let on = true, o = null;
      try { on = window.localStorage.getItem('gymbro.active') !== '0'; o = JSON.parse(window.localStorage.getItem('gymbro.pick') || 'null'); } catch (e) { on = true; }
      document.querySelectorAll('form.hday').forEach((f) => {
        const sig = JSON.stringify([on, o && o.g, o && o.x, (() => { try { return window.localStorage.getItem('gymbro.started'); } catch (e) { return null; } })()]);
        if (f.__hSig === sig) return; const first = f.__hSig === undefined; f.__hSig = sig;
        this.hWip(f.closest('.r') || document, on);
        this.hToday(f.closest('.r') || document, o);
        if (!on) { if (!first || !(o && o.g && o.g.length)) { f.querySelectorAll('input[name="g"]').forEach((c) => { c.checked = !!(o && o.g && o.g.indexOf(c.value) >= 0); }); this.hCount(f); } this.hMode(f); (f.closest('.r') || document).querySelectorAll('.wip-msg').forEach((m) => { m.style.display = 'none'; }); return; }
        let t = 0; try { t = Number(window.localStorage.getItem('gymbro.started')) || 0; } catch (e) { t = 0; }
        const root = f.closest('.r') || document;
        if (!(t && new Date(t).toDateString() !== new Date().toDateString())) {
          root.__day = null;
          root.querySelectorAll('.wip-h').forEach((x) => { x.textContent = 'Workout in progress'; });
          root.querySelectorAll('.wip-s').forEach((x) => { x.textContent = 'You have a workout going. The muscle groups you picked for it are already selected.'; });
          root.querySelectorAll('.wip-stop').forEach((x) => { x.textContent = 'Stop workout'; });
          root.querySelectorAll('.hask-h').forEach((x) => { x.textContent = 'You have a workout in progress'; });
          root.querySelectorAll('.hask-s').forEach((x) => { x.textContent = 'Do you want to resume your workout, or stop it and pick new exercises?'; });
          root.querySelectorAll('.hask-stop').forEach((x) => { x.textContent = 'Stop it and pick new exercises'; });
        } else {
          const day = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(t).getDay()];
          root.__day = day;
          root.querySelectorAll('.wip-h').forEach((x) => { x.textContent = 'You left ' + day + '\u2019s workout unfinished'; });
          root.querySelectorAll('.wip-s').forEach((x) => { x.textContent = 'Finish it to save the sets you checked off, or resume it. You need to close it before you can start a new workout. Its muscle groups are already selected.'; });
          root.querySelectorAll('.wip-stop').forEach((x) => { x.textContent = 'Finish it now'; });
          root.querySelectorAll('.hask-h').forEach((x) => { x.textContent = day + '\u2019s workout is still open'; });
          root.querySelectorAll('.hask-s').forEach((x) => { x.textContent = 'Do you want to resume it, or finish it and pick new exercises?'; });
          root.querySelectorAll('.hask-stop').forEach((x) => { x.textContent = 'Finish it and pick new exercises'; });
        }
        const g = o && o.g && o.g.length ? o.g : ['Chest', 'Back'];
        f.querySelectorAll('input[name="g"]').forEach((c) => { c.checked = g.indexOf(c.value) >= 0; });
        this.hCount(f);
      });
    }
  }
  hToday(root, o) {
    const x = o && o.x && o.x.length ? o.x : null;
    root.querySelectorAll('.wip-off').forEach((c) => { c.setAttribute('data-picks', x ? '1' : '0'); });
    root.querySelectorAll('.td-h').forEach((h) => { h.textContent = x ? 'Your workout today' : 'Build today\u2019s workout'; });
    root.querySelectorAll('.td-s').forEach((t) => { t.textContent = x ? ((o.g && o.g.length ? o.g.join(', ') : 'Your picks') + '. ' + x.length + (x.length === 1 ? ' exercise.' : ' exercises.')) : 'Pick your muscle groups below to build today\u2019s workout.'; });
  }
  componentDidMount() { this.hBoot(); }
  renderVals() {
    this.hBoot();
    const picked = (f) => Array.prototype.slice.call(f.querySelectorAll('input[name="g"]:checked')).map((c) => c.value);
    return {
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      hSel: (e) => { const f = e.currentTarget; setTimeout(() => { const g = picked(f); f.querySelector('.hg-n').textContent = g.length + (g.length === 1 ? ' muscle group' : ' muscle groups'); f.querySelector('.hg-list').textContent = g.join(', '); this.hMode(f); }, 0); },
      hStop: (e) => {
        const root = e.currentTarget.closest('.r') || document;
        try { window.localStorage.setItem('gymbro.active', '0'); window.localStorage.removeItem('gymbro.started'); } catch (err) { /* stays stopped on this screen only */ }
        this.hWip(root, false);
        root.querySelectorAll('.wip-msg').forEach((m) => { m.style.display = 'block'; m.textContent = (root.__day ? root.__day + '\u2019s workout is finished.' : 'Workout stopped.') + ' The sets you checked off are saved. Your muscle groups are still selected, so you can start a new workout.'; });
      },
      hAsk: (e) => {
        const bar = e.currentTarget.closest('.hnext'), ask = bar.querySelector('.hask'); const open = ask.style.display === 'none';
        ask.style.display = open ? 'flex' : 'none'; bar.querySelector('.hgo-b').style.display = open ? 'none' : 'flex';
      },
      hStartAsk: (e) => {
        const card = e.currentTarget.closest('.wip-off');
        card.querySelector('.sask').style.display = 'flex'; e.currentTarget.style.display = 'none';
      },
      hAskNo: (e) => {
        const card = e.currentTarget.closest('.wip-off'); if (!card) return;
        card.querySelector('.sask').style.display = 'none'; const sb = card.querySelector('.hst-b'); if (sb) sb.style.display = 'flex';
      },
      hAddGo: (e) => {
        const f = (e.currentTarget.closest('.r') || document).querySelector('form.hday'), g = f ? picked(f) : [];
        try { let o = null; try { o = JSON.parse(window.localStorage.getItem('gymbro.pick') || 'null'); } catch (x) { o = null; }
          o = o || {}; o.g = g; window.localStorage.setItem('gymbro.pick', JSON.stringify(o)); window.localStorage.setItem('gymbro.step', '1'); } catch (err) { /* opens Pick exercises with its sample groups */ }
      },
      hStopGo: (e) => {
        const g = picked(e.currentTarget.closest('form'));
        try { window.localStorage.setItem('gymbro.active', '0'); window.localStorage.removeItem('gymbro.started'); let o = null; try { o = JSON.parse(window.localStorage.getItem('gymbro.pick') || 'null'); } catch (x) { o = null; }
          o = o || {}; o.g = g; window.localStorage.setItem('gymbro.pick', JSON.stringify(o)); window.localStorage.setItem('gymbro.step', '1'); } catch (err) { /* opens Pick exercises with its sample groups */ }
      },
      hStart: (e) => { try { window.localStorage.setItem('gymbro.active', '1'); window.localStorage.setItem('gymbro.started', String(Date.now())); } catch (err) { /* opens the workout anyway */ }  setTimeout(() => this.hApply(), 0); },
      hClear: (e) => { const f = e.currentTarget.closest('form'); f.querySelectorAll('input[name="g"]').forEach((c) => { c.checked = false; }); },
      hGo: (e) => {
        const g = picked(e.currentTarget.closest('form'));
        try { let o = null; try { o = JSON.parse(window.localStorage.getItem('gymbro.pick') || 'null'); } catch (x) { o = null; }
          o = o || {}; o.g = g; window.localStorage.setItem('gymbro.pick', JSON.stringify(o)); window.localStorage.setItem('gymbro.step', '1'); } catch (err) { /* opens Pick exercises with its sample groups */ }
      }
    };
  }
}"""


def home_groups(size, cols):
    bar = (f'<div class="hnext col g8" style="position: sticky; bottom: {96 if size == "phone" else 16}px; z-index: 6; padding: 10px; border-radius: 16px; background: rgba(20,20,20,.96); border: 1px solid rgba(255,122,26,.55); box-shadow: 0 10px 28px rgba(0,0,0,.7)">'
           f'<div class="row between g12"><span class="col" role="status" style="min-width: 0"><span class="b row g6" style="color: #FFA35C">{ic("check", 18, 2.8)}<span><span class="hg-n">0 muscle groups</span> picked</span></span><span class="hg-list xs mute" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis"></span></span>'
           f'<button type="button" class="chip" onClick="{{{{ hClear }}}}" style="flex: none; padding: 0 12px">{ic("close", 16, 2.4)}Clear</button></div>'
           f'<a href="{href("Group", size)}" class="hgo-a btn pri" onClick="{{{{ hGo }}}}" style="display: none">Next: pick your exercises{ic("next", 20, 2.4)}</a>'
           f'<button type="button" class="hgo-b btn pri" onClick="{{{{ hAsk }}}}">Next: pick your exercises{ic("next", 20, 2.4)}</button>'
           f'<div class="hask col g8" role="alertdialog" aria-label="You have a workout in progress" style="display: none; padding: 12px; border-radius: 12px; border: 2px solid #FF7A1A; background: #1C1C1C">'
           f'<span class="hask-h d t2">You have a workout in progress</span><span class="hask-s sm mute">Do you want to resume your workout, or stop it and pick new exercises?</span>'
           f'<a href="{href("Player", size)}" class="btn pri">{ic("play", 20, 1.9, "currentColor")}Resume my workout</a>'
           f'<a href="{href("Group", size)}" class="btn quiet" onClick="{{{{ hStopGo }}}}" style="border: 1px solid #5A2A2A; color: #FF8A80">{ic("close", 20, 2.4)}<span class="hask-stop">Stop it and pick new exercises</span></a>'
           f'<button type="button" class="btn quiet s" onClick="{{{{ hAsk }}}}">Cancel</button></div></div>')
    return (f'<form class="hday col g12" onChange="{{{{ hSel }}}}" onClick="{{{{ hSel }}}}">{sec("Muscle groups", "<span class=\'sm mute\'>Starred first</span>")}'
            f'<span class="sm mute">Tap one muscle group or several. Nothing opens until you press Next.</span>{day_tiles(size, cols)}{bar}</form>')


def home(size):
    if size == 'phone':
        body = (topbar(size, 'Home') + f'<div class="col g24" style="padding: 0 16px">{searchbox()}{today_card(size)}{pro_ends_card(size)}'
                f'{home_groups(size, 2)}{ad_banner(size)}'
                f'{favorites(size)}{recents(size)}{last_session(size)}</div>')
        return page(size, 'Home', 'Home', body, 'Home', resume=False, script=HSCRIPT)
    rw = 320 if size == 'tablet' else 360
    cols = 3
    body = (topbar(size, 'Home') + f'<div class="row top g32"><div class="col g32 grow">'
            f'{home_groups(size, cols)}{ad_banner(size)}'
            f'{recents(size, True)}</div>'
            f'<div class="col g24" style="width: {rw}px; flex: none">{today_card(size)}{pro_ends_card(size)}{favorites(size)}{last_session(size)}</div></div>')
    return page(size, 'Home', f'Home ({size})', body, 'Home', resume=False, script=HSCRIPT)


# ------------------------------------------------------------------ Group
CHEST = [('cgpress', 'Close-grip dumbbell press', ['Chest', 'Triceps'], 'Dumbbell', True),
         ('floorfly', 'Dumbbell floor fly', ['Chest'], 'Dumbbell', True),
         ('inclinehammer', 'Incline dumbbell hammer press', ['Chest', 'Front delts', 'Triceps'], 'Dumbbell', False),
         ('floorpress', 'Dumbbell floor press', ['Chest', 'Triceps', 'Front delts'], 'Dumbbell', False),
         ('singlefly', 'Single-arm dumbbell fly', ['Chest'], 'Dumbbell', False),
         ('cgpushup', 'Close-grip push-up', ['Triceps', 'Chest', 'Front delts'], 'Bodyweight', False),
         ('declinepushup', 'Decline push-up', ['Chest', 'Triceps', 'Front delts'], 'Bodyweight', False),
         ('plyopushup', 'Plyo push-up', ['Chest', 'Triceps', 'Front delts'], 'Bodyweight', False)]
PICKED = ['cgpress', 'floorfly', 'gorillarow', 'pendlayrow']
GEAR = ['All', 'Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight']


def mtags(ms):
    return ''.join(f'<span class="tag {"hot" if i == 0 else "warm"}"><span class="dot" style="background: currentColor"></span>{m}</span>' for i, m in enumerate(ms))


GSCRIPT = """class Component extends DCLogic {
  gGet() { try { return JSON.parse(window.localStorage.getItem('gymbro.pick') || 'null'); } catch (e) { return null; } }
  gPut(o) { try { window.localStorage.setItem('gymbro.pick', JSON.stringify(o)); } catch (e) { /* storage not available: picks last only while this screen is open */ } }
  gSaveForm(form) {
    const o = { st: 0, x: [], g: [], v: {}, sel: {}, po: false };
    form.querySelectorAll('input[name="st"]').forEach((r, i) => { if (r.checked) o.st = i; });
    form.querySelectorAll('input[name="x"]').forEach((c) => { if (c.checked) o.x.push(c.value); });
    form.querySelectorAll('input[name="g"]').forEach((c) => { if (c.checked) o.g.push(c.value); });
    form.querySelectorAll('.wk').forEach((w) => { const rows = this.wkRows(w); o.v[w.getAttribute('data-x')] = { sets: String(rows.length), rows: rows.map((r) => [Number(r.querySelector('.ws-w').textContent), Number(r.querySelector('.ws-r').textContent)]) }; });
    form.querySelectorAll('select').forEach((x) => { o.sel[x.name] = x.value; });
    const po = form.querySelector('#po'); if (po) o.po = po.checked;
    const wn = form.querySelector('#wn'); if (wn) o.wn = wn.value;
    this.gPut(o);
  }
  gRestore(form, first) {
    let o = this.gGet(); if (!o) { if (form.__gHad) { form.__gHad = false; form.reset(); } return; }
    form.__gHad = true;
    let p = null; try { p = window.localStorage.getItem('gymbro.step'); if (p !== null) window.localStorage.removeItem('gymbro.step'); } catch (e) { p = null; }
    const step = p !== null ? Number(p) : (first ? (o.st || 0) : -1);
    if (step >= 0) form.querySelectorAll('input[name="st"]').forEach((r, i) => { r.checked = i === step; });
    if (o.x) form.querySelectorAll('input[name="x"]').forEach((c) => { c.checked = o.x.indexOf(c.value) >= 0; });
    if (o.g && o.g.length) form.querySelectorAll('input[name="g"]').forEach((c) => { c.checked = o.g.indexOf(c.value) >= 0; });
    form.querySelectorAll('.wk').forEach((w) => { const v = o.v && o.v[w.getAttribute('data-x')]; if (!v || !v.rows) return;
      const all = Array.prototype.slice.call(w.querySelectorAll('.ws'));
      v.rows.forEach((x, i) => { if (!all[i]) return; all[i].querySelector('.ws-w').textContent = x[0]; all[i].querySelector('.ws-r').textContent = x[1]; all[i].__set = true; });
      this.wkSetN(w, v.rows.length); });
    this.wkFirst(form);
    form.querySelectorAll('select').forEach((x) => { if (o.sel && o.sel[x.name] != null) x.value = o.sel[x.name]; });
    const po = form.querySelector('#po'); if (po) po.checked = !!o.po;
    const wn = form.querySelector('#wn'); if (wn && o.wn) wn.value = o.wn;
  }
  wkRows(card) { return Array.prototype.slice.call(card.querySelectorAll('.ws')).filter((r) => !r.classList.contains('ws-off')); }
  wkSum(card) {
    const rows = this.wkRows(card);
    card.querySelectorAll('.ws').forEach((r) => { r.querySelector('.ws-v').textContent = r.querySelector('.ws-w').textContent + ' lb \u00d7 ' + r.querySelector('.ws-r').textContent; });
    card.querySelector('.wk-n').textContent = rows.length + (rows.length === 1 ? ' set' : ' sets');
    card.querySelector('.wk-sum').textContent = rows.length + (rows.length === 1 ? ' set: ' : ' sets: ') + rows.map((r) => r.querySelector('.ws-w').textContent + ' \u00d7 ' + r.querySelector('.ws-r').textContent).join(', ');
  }
  wkSetN(card, n) {
    const all = Array.prototype.slice.call(card.querySelectorAll('.ws')); n = Math.min(all.length, Math.max(1, n));
    all.forEach((r, i) => {
      const on = i < n, was = !r.classList.contains('ws-off');
      if (on && !was && !r.__set && i > 0) { r.querySelector('.ws-w').textContent = all[i - 1].querySelector('.ws-w').textContent; r.querySelector('.ws-r').textContent = all[i - 1].querySelector('.ws-r').textContent; }
      if (!on) this.wsShow(r, false);
      r.classList.toggle('ws-off', !on); r.style.display = on ? '' : 'none';
    });
    this.wkSum(card);
  }
  wsShow(r, open) { r.querySelector('.ws-x').style.display = open ? 'flex' : 'none'; r.querySelector('.ws-row').style.display = open ? 'none' : 'flex'; r.querySelector('.ws-row').setAttribute('aria-expanded', open ? 'true' : 'false'); }
  wkShow(card, open) {
    card.querySelector('.wk-b').style.display = open ? 'flex' : 'none'; card.querySelector('.wk-h').setAttribute('aria-expanded', open ? 'true' : 'false');
    card.querySelector('.wk-chev').style.transform = open ? 'rotate(180deg)' : 'none'; card.style.borderColor = open ? 'rgba(255,122,26,.7)' : '';
    if (!open) card.querySelectorAll('.ws').forEach((r) => this.wsShow(r, false));
  }
  wkFirst(form) {
    const st2 = form.querySelector('#st-2'); if (!st2 || !st2.checked) return;
    const vis = Array.prototype.slice.call(form.querySelectorAll('.wk')).filter((w) => w.offsetParent !== null);
    if (vis.length && !vis.some((w) => w.querySelector('.wk-b').style.display !== 'none')) this.wkShow(vis[0], true);
  }
  dfSet(x, on) { x.setAttribute('aria-checked', on ? 'true' : 'false'); x.style.borderColor = on ? '#FF7A1A' : '#2B2B2B'; x.style.background = on ? 'rgba(255,122,26,.12)' : '#1C1C1C'; x.querySelector('.chk').classList.toggle('on', on); }
  dfSave(box) {
    const is = (m) => box.querySelector('.df-mode[data-m="' + m + '"]').getAttribute('aria-checked') === 'true';
    const o = { last: is('last'), std: is('std'), sets: box.querySelector('.df-v[data-f="sets"]').textContent, reps: box.querySelector('.df-v[data-f="reps"]').textContent };
    try { window.localStorage.setItem('gymbro.defaults', JSON.stringify(o)); } catch (e) { /* storage not available: kept only while this screen is open */ }
    const m = box.querySelector('.df-msg'); m.style.display = 'block'; const n = o.sets + ' sets of ' + o.reps + ' reps';
    m.textContent = o.last && o.std ? 'Saved. An exercise you have done before starts from last time. An exercise you have never done starts at ' + n + '.'
      : o.last ? 'Saved. An exercise you have done before starts from last time. An exercise you have never done starts empty, and you fill it in.'
      : 'Saved. Every exercise starts at ' + n + ', even if you have done it before.';
  }
  dfRestore(form) {
    let o = null; try { o = JSON.parse(window.localStorage.getItem('gymbro.defaults') || 'null'); } catch (e) { o = null; }
    const box = form.querySelector('.df'); if (!o || !box || typeof o.last !== 'boolean') return;
    ['sets', 'reps'].forEach((f) => { if (o[f]) box.querySelector('.df-v[data-f="' + f + '"]').textContent = o[f]; });
    box.querySelectorAll('.df-mode').forEach((x) => this.dfSet(x, !!o[x.getAttribute('data-m')]));
  }
  svAskHide(card) { const a = card.querySelector('.sv-ask'); a.style.display = 'none'; a.__row = null; }
  svLoad(form, row) {
    const spec = row.getAttribute('data-x').split(',').map((t) => { const a = t.split(':'), v = a[1].split('x').map(Number); return { k: a[0], n: v[0], r: v[1], w: v[2] }; });
    const keys = spec.map((x) => x.k), gs = row.getAttribute('data-g').split(',');
    form.querySelectorAll('input[name="x"]').forEach((c) => { c.checked = keys.indexOf(c.value) >= 0; });
    form.querySelectorAll('input[name="g"]').forEach((c) => { c.checked = gs.indexOf(c.value) >= 0; });
    form.querySelectorAll('select').forEach((x) => { x.value = 'all'; });
    const po = form.querySelector('#po'); if (po) po.checked = false;
    spec.forEach((x) => { const w = form.querySelector('.wk[data-x="' + x.k + '"]'); if (!w) return;
      Array.prototype.slice.call(w.querySelectorAll('.ws')).forEach((r, i) => { if (i >= x.n) { r.__set = false; return; } r.querySelector('.ws-w').textContent = x.w; r.querySelector('.ws-r').textContent = x.r; r.__set = true; });
      this.wkSetN(w, x.n); });
    form.querySelectorAll('.wk').forEach((w) => this.wkShow(w, false));
    const wn = form.querySelector('#wn'); if (wn) wn.value = row.getAttribute('data-wn');
    const ok = form.querySelector('.sv-ok'); if (ok) { ok.style.display = 'flex'; ok.querySelector('.sv-ok-t').textContent = 'Loaded: ' + row.getAttribute('data-wn'); }
    this.svAskHide(row.closest('.sv'));
    form.querySelectorAll('input[name="st"]').forEach((r, i) => { r.checked = i === 2; });
    form.scrollIntoView({ block: 'start' });
  }
  gBoot() {
    if (this.__gBooted) return; this.__gBooted = true;
    const run = (first) => { document.querySelectorAll('form.day').forEach((f) => { this.gRestore(f, first); this.dfRestore(f); }); };
    setTimeout(() => run(true), 250);
    window.addEventListener('storage', (e) => { if (!e.key || e.key.indexOf('gymbro.') >= 0) run(false); });
  }
  componentDidMount() { this.gBoot(); }
  renderVals() {
    this.gBoot();
    return {
      gSave: (e) => { const f = e.currentTarget; setTimeout(() => { this.wkFirst(f); this.gSaveForm(f); }, 0); },
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      clearG: (e) => {
        e.currentTarget.closest('form').querySelectorAll('input[name="g"]').forEach((i) => { i.checked = false; });
      },
      clearX: (e) => {
        e.currentTarget.closest('form').querySelectorAll('input[name="x"]').forEach((i) => { i.checked = false; });
      },
      gStart: (e) => { try { window.localStorage.setItem('gymbro.active', '1'); window.localStorage.setItem('gymbro.started', String(Date.now())); } catch (err) { /* opens the workout anyway */ } },
      wkOpen: (e) => {
        const card = e.currentTarget.closest('.wk'), form = card.closest('form');
        const open = card.querySelector('.wk-b').style.display === 'none';
        form.querySelectorAll('.wk').forEach((w) => this.wkShow(w, w === card && open));
        if (open) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      },
      wkN: (e) => { const card = e.currentTarget.closest('.wk'); this.wkSetN(card, this.wkRows(card).length + Number(e.currentTarget.getAttribute('data-d'))); },
      wsOpen: (e) => {
        const r = e.currentTarget.closest('.ws'); const open = r.querySelector('.ws-x').style.display === 'none';
        r.closest('.wk').querySelectorAll('.ws').forEach((o) => this.wsShow(o, o === r && open));
      },
      wsStep: (e) => {
        const b = e.currentTarget, r = b.closest('.ws'), f = b.getAttribute('data-f'), el = r.querySelector('.ws-' + f);
        el.textContent = String(Math.max(f === 'w' ? 0 : 1, Number(el.textContent) + Number(b.getAttribute('data-d')))); r.__set = true;
        this.wkSum(r.closest('.wk'));
      },
      svOpen: (e) => {
        const card = e.currentTarget.closest('.sv'), b = card.querySelector('.sv-b'); const on = b.style.display === 'none';
        b.style.display = on ? 'flex' : 'none'; e.currentTarget.setAttribute('aria-expanded', on ? 'true' : 'false');
        card.querySelector('.sv-chev').style.transform = on ? 'rotate(180deg)' : 'none'; if (!on) this.svAskHide(card);
      },
      svTap: (e) => {
        const row = e.currentTarget.closest('.sv-row'), card = row.closest('.sv'), form = row.closest('form');
        const n = form.querySelectorAll('input[name="x"]:checked').length;
        if (!n) { this.svLoad(form, row); return; }
        const a = card.querySelector('.sv-ask'); a.__row = row; a.__mode = 'load'; a.style.display = 'flex';
        a.querySelector('.sv-q').textContent = "Replace today's picks with " + row.getAttribute('data-n') + '?';
        a.querySelector('.sv-s').textContent = 'You have ' + n + (n === 1 ? ' exercise' : ' exercises') + ' picked for today. Replace swaps ' + (n === 1 ? 'it' : 'them') + ' for this saved workout. Cancel changes nothing.';
        a.querySelector('.sv-yes').textContent = 'Replace'; a.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      },
      svRm: (e) => {
        const row = e.currentTarget.closest('.sv-row'), a = row.closest('.sv').querySelector('.sv-ask'); a.__row = row; a.__mode = 'rm'; a.style.display = 'flex';
        a.querySelector('.sv-q').textContent = 'Remove ' + row.getAttribute('data-n') + '?';
        a.querySelector('.sv-s').textContent = "It is taken off your saved workouts list. Today's picks do not change.";
        a.querySelector('.sv-yes').textContent = 'Remove'; a.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      },
      svYes: (e) => {
        const card = e.currentTarget.closest('.sv'), a = card.querySelector('.sv-ask'), row = a.__row; if (!row) return;
        if (a.__mode === 'load') { this.svLoad(card.closest('form'), row); return; }
        row.parentNode.removeChild(row); this.svAskHide(card);
        const left = card.querySelectorAll('.sv-row').length; card.querySelector('.sv-n').textContent = left + ' saved';
        if (!left) card.querySelector('.sv-none').style.display = 'block';
      },
      svNo: (e) => { this.svAskHide(e.currentTarget.closest('.sv')); },
      dfOpen: (e) => {
        const box = e.currentTarget.closest('.step2').querySelector('.df'); const on = box.style.display === 'none';
        box.style.display = on ? 'flex' : 'none';
        e.currentTarget.closest('.step2').querySelectorAll('.df-gear').forEach((g) => g.setAttribute('aria-expanded', on ? 'true' : 'false'));
        if (on) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      },
      dfMode: (e) => {
        const b = e.currentTarget, box = b.closest('.df');
        const on = b.getAttribute('aria-checked') !== 'true';
        if (!on && box.querySelectorAll('.df-mode[aria-checked="true"]').length < 2) {
          const m = box.querySelector('.df-msg'); m.style.display = 'block'; m.textContent = 'Keep at least one of the two on, so every exercise has numbers to start from.'; return;
        }
        this.dfSet(b, on);
        this.dfSave(box);
      },
      dfStep: (e) => {
        const b = e.currentTarget, box = b.closest('.df'), f = b.getAttribute('data-f');
        const el = box.querySelector('.df-v[data-f="' + f + '"]'); const max = f === 'sets' ? 10 : 30;
        el.textContent = String(Math.min(max, Math.max(1, Number(el.textContent) + Number(b.getAttribute('data-d')))));
        this.dfSave(box);
      },
      dfApply: (e) => {
        const box = e.currentTarget.closest('.df'), form = box.closest('form');
        const v = { sets: box.querySelector('.df-v[data-f="sets"]').textContent, reps: box.querySelector('.df-v[data-f="reps"]').textContent };
        let n = 0;
        form.querySelectorAll('.wk').forEach((w) => { if (w.offsetParent !== null) n += 1; this.wkSetN(w, Number(v.sets)); w.querySelectorAll('.ws').forEach((r) => { r.querySelector('.ws-r').textContent = v.reps; }); this.wkSum(w); });
        const m = box.querySelector('.df-msg'); m.style.display = 'block';
        m.textContent = "Done. Today's " + n + ' exercises are now ' + v.sets + ' sets of ' + v.reps + ' reps. Weights did not change.';
      }
    };
  }
}"""


def pick_foot(size, noun, cta, to, kind):
    cls, cnt, clr = ('foot0', 'gkn', 'clearG') if kind == 'g' else ('foot1', 'pkn', 'clearX')
    return (f'<div class="foot {cls} col g8" style="position: sticky; bottom: {96 if size == "phone" else 16}px; z-index: 4; padding: 10px; border-radius: 16px; background: rgba(20,20,20,.96); border: 1px solid rgba(255,122,26,.55); box-shadow: 0 10px 28px rgba(0,0,0,.7)">'
            f'<div class="row between g12"><span class="b row g6" role="status" style="color: #FFA35C">{ic("check", 18, 2.8)}<span>{noun}: <span class="{cnt}"></span> picked for today</span></span>'
            f'<button type="button" class="chip" onClick="{{{{ {clr} }}}}" style="flex: none; padding: 0 12px">{ic("close", 16, 2.4)}Clear</button></div>'
            f'<label for="{to}" class="btn pri">{cta}{ic("next", 20, 2.4)}</label></div>')


TITLES = ['Exercises', 'Pick exercises', 'Today workout']


def hdr(size, to, lab, title):
    back = f'<label for="{to}" class="chip" aria-label="Back to {lab}" style="padding: 0 14px 0 8px; gap: 2px; flex: none">{ic("back", 20)}{lab}</label>'
    if size == 'phone':
        return f'<header class="row g12" style="padding: 12px 16px 0">{back}<h1 class="d t1 grow">{title}</h1></header>'
    return f'<header class="row g16" style="height: 52px">{back}<h1 class="d grow" style="font-size: 40px">{title}</h1></header>'


def df_parts(size=None):
    if size is None:  # callers do not pass the size yet: take it from the screen function that is building the page
        import sys
        fr = sys._getframe(1)
        while fr is not None and fr.f_locals.get('size') not in SUF: fr = fr.f_back
        size = fr.f_locals['size'] if fr is not None else 'phone'
    dfgear = (f'<button type="button" class="df-gear ib" onClick="{{{{ dfOpen }}}}" aria-expanded="false" aria-label="Standard sets and reps" style="width: 48px; height: 48px; flex: none; color: #FF7A1A; border: 1px solid rgba(255,122,26,.55)">{ic("gear", 24, 2.2)}</button>')
    def dfmode(m, on, t, sub):
        return (f'<button type="button" role="checkbox" data-m="{m}" aria-checked="{"true" if on else "false"}" class="df-mode row g12" onClick="{{{{ dfMode }}}}" style="min-height: 64px; padding: 10px 14px; border-radius: 12px; text-align: left; color: inherit; '
                f'border: 1px solid {"#FF7A1A" if on else "#2B2B2B"}; background: {"rgba(255,122,26,.12)" if on else "#1C1C1C"}"><span class="chk{" on" if on else ""}" style="width: 28px; height: 28px; flex: none; border-radius: 8px">{ic("check", 16, 2.6)}</span>'
                f'<span class="col grow"><span class="b">{t}</span><span class="sm mute">{sub}</span></span></button>')
    def dfstep(f, lab, val):
        return (f'<div class="col g4 grow"><span class="lbl" style="text-align: center">{lab}</span><div class="row g8">'
                f'<button type="button" class="ib" data-f="{f}" data-d="-1" onClick="{{{{ dfStep }}}}" aria-label="Fewer {lab.lower()}" style="width: 52px; height: 52px">{ic("minus", 24, 2.4)}</button>'
                f'<span class="df-v d grow" data-f="{f}" style="text-align: center; font-size: 30px">{val}</span>'
                f'<button type="button" class="ib" data-f="{f}" data-d="1" onClick="{{{{ dfStep }}}}" aria-label="More {lab.lower()}" style="width: 52px; height: 52px">{ic("plus", 24, 2.4)}</button></div></div>')
    dfbox = (f'<section class="df card col g12" aria-label="Standard sets and reps" style="display: none; padding: 14px; border-color: rgba(255,122,26,.55)">'
             f'<div class="row between g12"><h3 class="d t2">Standard sets and reps</h3><button type="button" class="chip" onClick="{{{{ dfOpen }}}}">Done</button></div>'
             f'<span class="sm mute">Choose what every exercise starts with. You can turn on both. You can still change any exercise below.</span>'
             f'<div class="col g8" role="group" aria-label="What exercises start with">'
             f'{dfmode("last", True, "Use what I did last time", "If you have done the exercise before, it starts with the sets, reps and weight from the previous time. When this is on, it wins over your standard.")}'
             f'{dfmode("std", True, "Use my standard", "An exercise you have never done starts at your standard sets and reps. If last time is off, every exercise starts at your standard.")}</div>'
             f'<div class="row g16">{dfstep("sets", "Standard sets", 4)}{dfstep("reps", "Standard reps", 10)}</div>'
             f'<button type="button" class="btn quiet s" onClick="{{{{ dfApply }}}}">Set today\'s exercises to my standard</button>'
             f'<span class="df-msg sm b" role="status" style="display: none; padding: 8px 12px; border-radius: 10px; background: rgba(255,122,26,.12); color: #FFA35C"></span>'
             f'<span class="df-style note">Change your style in <a href="{href("Routine", size)}" style="color: #FF7A1A; font-weight: 600">Workout settings</a> to change the standard reps.</span></section>')
    return dfgear, dfbox


def group(size, preset=None, start=1, groups=('Chest', 'Back', 'Shoulders', 'Arms')):
    preset = preset or {}
    start = 2 if preset else start
    chips = ''.join(f'<button type="button" class="chip{" on" if g == "All" else ""}" aria-pressed="{"true" if g == "All" else "false"}">{g}</button>' for g in GEAR)
    count = '<span class="sm mute">Step 1 of 2. Tap an exercise to pick it. Tap a star to make it a favorite: favorites move to the top. Switch muscle group or equipment any time: your picks stay.</span>'
    C = lambda rows, g: [r + (g,) for r in rows]
    TODAYS = (C(CHEST[:2], 'chest') + C([('gorillarow', 'Dumbbell gorilla row', ['Lats', 'Biceps'], 'Dumbbell', True)], 'back')
              + C(CHEST[2:4], 'chest') + C([('pendlayrow', 'Pendlay row', ['Lats', 'Traps', 'Biceps'], 'Barbell', False)], 'back')
              + C([('ohp', 'Dumbbell overhead press', ['Shoulders', 'Triceps'], 'Dumbbell', False), ('lateralraise', 'Dumbbell lateral raise', ['Shoulders'], 'Dumbbell', False)], 'shoulders')
              + C([('seatedcurl', 'Seated dumbbell curl', ['Biceps'], 'Dumbbell', False), ('frenchpress', 'Dumbbell French press', ['Triceps'], 'Dumbbell', False)], 'arms'))
    band = f'<span class="band">{ic("check", 14, 2.8)}Picked for today. Tap again to remove.</span>'
    def sel(name, lab, opts):
        return (f'<label class="col g4 grow" style="min-width: 0"><span class="xs mute">{lab}</span><select class="sel" name="{name}" aria-label="{lab}">'
                + ''.join(f'<option value="{v}">{l}</option>' for v, l in opts) + '</select></label>')
    gsel = sel('gf', 'Muscle group', [('all', 'All my groups'), ('chest', 'Chest'), ('back', 'Back'), ('shoulders', 'Shoulders'), ('arms', 'Arms')])
    esel = sel('ef', 'Equipment', [('all', 'All equipment')] + [(g.lower(), g) for g in GEAR[1:]])
    ponly = '<label class="chip" style="flex: none; align-self: flex-end; height: 52px; border-radius: 10px"><input type="checkbox" id="po">Picked only</label>'
    sonly = '<label class="chip" style="flex: none; align-self: flex-end; height: 52px; border-radius: 10px"><input type="checkbox" id="so">Starred only</label>'
    sall = f'<a href="{href("Picker", size)}" class="btn quiet s" style="flex: 1; white-space: nowrap">{ic("search", 20)}Search all exercises</a>'
    which = (f'<div class="col g8"><div class="row g8">{gsel}{esel}</div><div class="row g8">{sall}</div><div class="row g8">{ponly.replace("flex: none; align-self: flex-end; height: 52px; border-radius: 10px", "flex: 1; height: 44px; justify-content: center")}{sonly.replace("flex: none; align-self: flex-end; height: 52px; border-radius: 10px", "flex: 1; height: 44px; justify-content: center")}</div></div>' if size == 'phone'
             else f'<div class="row g8" style="align-items: flex-end; max-width: 960px">{gsel}{esel if size != "desktop" else ""}{sall.replace("flex: 1;", "flex: none; height: 52px;")}{ponly}{sonly if size != "desktop" else ""}</div>')
    none = '<p class="none sm mute" style="padding: 12px 4px">No exercises in today\'s groups use that equipment. Pick another.</p>'
    more = lambda n: f'<a href="{href("Player", size)}" class="xs b" aria-label="See how to do {n}" style="position: absolute; right: 10px; bottom: 8px; color: #D6D6D6; padding: 6px 4px">How to do it ›</a>'
    foot = pick_foot(size, 'Exercises', "Let\'s go to the workout", 'st-2', 'x')
    foot0 = pick_foot(size, 'Muscle groups', 'Next: pick your exercises', 'st-1', 'g')
    note0 = '<span class="note">Tap as many muscle groups as you want, then Next. Tap a group again to unselect. Your pick lasts for today only.</span>'
    ask0 = '<div class="col g4"><span class="d t2">What are you training today?</span><span class="sm mute">Pick one or more muscle groups. Tap a star to make a group a favorite: favorites move to the top.</span></div>'
    none2 = '<p class="none2 sm mute" style="padding: 12px 4px">This mockup only has sample exercises for Chest, Back, Shoulders and Arms. The real app lists every group you picked.</p>'
    SAVEDW = [('coach', 'From your AI coach: next workout', 'your AI coach workout', 'AI coach: next workout', 'Chest,Back', 'cgpress:4x8x50,floorfly:3x12x25,gorillarow:4x10x45,pendlayrow:3x8x100', True),
              ('push', 'Push day', 'Push day', 'Push day', 'Chest,Shoulders,Arms', 'cgpress:4x8x50,inclinehammer:3x10x40,ohp:4x10x35,frenchpress:3x12x30', False),
              ('upper', 'Upper body day', 'Upper body day', 'Upper body day', 'Chest,Back,Shoulders,Arms', 'cgpress:3x10x45,gorillarow:3x10x40,ohp:3x10x35,seatedcurl:3x12x25,frenchpress:3x12x30', False)]
    def svrow(k, title, ask, wn, gs, xs, pro):
        n = len(xs.split(','))
        return (f'<div class="sv-row row g8" style="align-items: stretch" data-n="{ask}" data-wn="{wn}" data-g="{gs}" data-x="{xs}">'
                f'<button type="button" class="sv-go row g12 grow" onClick="{{{{ svTap }}}}" aria-label="Load {ask}" style="min-width: 0; min-height: 56px; padding: 6px 10px; border-radius: 12px; border: 1px solid {"rgba(255,122,26,.55)" if pro else "#2B2B2B"}; background: #1C1C1C; text-align: left; color: inherit">'
                f'<span class="col grow" style="min-width: 0; gap: 2px"><span class="b">{title}</span><span class="row g6 xs mute" style="min-width: 0">{'<span class="tag hl" style="height: 20px; padding: 0 6px; font-size: 12px; flex: none">Pro</span>' if pro else ''}<span style="min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{n} exercises, {gs.replace(",", ", ")}</span></span></span>'
                f'<span class="mute" style="display: flex; flex: none">{ic("next", 20)}</span></button>'
                f'<button type="button" class="chip" onClick="{{{{ svRm }}}}" aria-label="Remove {ask}" style="flex: none; align-self: center; padding: 0 12px">Remove</button></div>')
    svopen = False
    saved0 = (f'<section class="sv card col g8" aria-label="Saved workouts" style="padding: 10px 12px">'
              f'<button type="button" class="sv-h row g12" onClick="{{{{ svOpen }}}}" aria-expanded="{"true" if svopen else "false"}" aria-label="Show or hide your saved workouts" style="width: 100%; min-height: 44px; text-align: left; color: inherit; background: none; border: 0; padding: 0">'
              f'<span style="display: flex; color: #FFA35C; flex: none">{ic("save", 22)}</span><span class="col grow" style="min-width: 0"><span class="d t2">Saved workouts</span>'
              f'<span class="xs mute"><span class="sv-n">{len(SAVEDW)} saved</span>. Tap to show or hide the list.</span></span>'
              f'<span class="sv-chev" style="display: flex; color: #FFA35C; flex: none{"; transform: rotate(180deg)" if svopen else ""}">{ic("chev", 24, 2.4)}</span></button>'
              f'<div class="sv-b col g8" style="display: {"flex" if svopen else "none"}">'
              f'<div class="{"col g8" if size == "phone" else "grid g12"}"{"" if size == "phone" else f' style="grid-template-columns: repeat({3 if size == "desktop" else 2}, minmax(0, 1fr))"'}>{"".join(svrow(*w) for w in SAVEDW)}</div>'
              f'<p class="sv-none sm mute" style="display: none; padding: 4px">No saved workouts yet. To save one, finish a workout and tap Save as a workout.</p>'
              f'<div class="sv-ask col g8" role="alertdialog" aria-label="Please confirm" style="display: none; padding: 12px; border-radius: 12px; border: 2px solid #FF7A1A; background: #1C1C1C">'
              f'<span class="sv-q d t2"></span><span class="sv-s sm mute"></span>'
              f'<div class="row g8"><button type="button" class="sv-yes btn pri s" onClick="{{{{ svYes }}}}" style="flex: 1">Replace</button>'
              f'<button type="button" class="btn quiet s" onClick="{{{{ svNo }}}}" style="flex: 1">Cancel</button></div></div>'
              f'<span class="note">Sample saved workouts for the mockup</span></div></section>')
    svok = (f'<div class="sv-ok row g12" role="status" style="display: none; padding: 10px 14px; border-radius: 12px; background: rgba(255,122,26,.12); border: 1px solid rgba(255,122,26,.45)">{ic("check", 20, 2.6)}'
            '<span class="col"><span class="sv-ok-t b"></span><span class="xs mute">Same exercises, sets, reps and weight as saved. Change anything, add more, or start.</span></span></div>')
    hdr1 = hdr(size, 'st-0', 'Muscle groups', 'Pick exercises')
    hdr2 = hdr(size, 'st-1', 'Pick exercises', "Today\'s workout")
    st = ''.join(f'<input type="radio" name="st" id="st-{i}" class="st"{" checked" if i == start else ""} aria-label="Step {i + 1}">' for i in range(3))
    ck = lambda k: ' checked' if k in preset else ''
    loaded = (f'<div class="row g12" role="status" style="padding: 10px 14px; border-radius: 12px; background: rgba(255,122,26,.12); border: 1px solid rgba(255,122,26,.45)">{ic("check", 20, 2.6)}'
              '<span class="col"><span class="b">Loaded from Fri, Nov 28: Chest and Back</span><span class="xs mute">Same exercises and numbers as that day. Change anything, add more, or start.</span></span></div>' if preset else '')
    def vt(k, f, lab, val, unit=''):
        return (f'<label class="vt" onClick="{{{{ open }}}}"><input type="radio" name="ed-{k}" data-f="{f}" aria-label="Change {lab.lower()}"><span class="xs mute">{lab}</span>'
                f'<span class="row g4" style="align-items: baseline"><span class="v" data-f="{f}">{val}</span>{f'<span class="xs mute">{unit}</span>' if unit else ''}</span></label>')
    def sb(f, lab, val, d, unit=''):
        return (f'<div class="sb" data-f="{f}"><button type="button" class="pm" data-f="{f}" data-d="-{d}" onClick="{{{{ step }}}}" aria-label="{lab} down by {d}">{ic("minus", 30, 2.8)}</button>'
                f'<span class="col grow" style="align-items: center; gap: 2px"><span class="row g6" style="align-items: baseline"><span class="v" data-f="{f}">{val}</span>{f'<span class="sm mute">{unit}</span>' if unit else ''}</span>'
                f'<span class="xs mute">{lab}, {d} at a time</span></span>'
                f'<button type="button" class="pm" data-f="{f}" data-d="{d}" onClick="{{{{ step }}}}" aria-label="{lab} up by {d}">{ic("plus", 30, 2.8)}</button></div>')
    START = {'cgpress': 45, 'floorfly': 25, 'gorillarow': 40, 'inclinehammer': 40, 'floorpress': 45, 'pendlayrow': 95, 'ohp': 35, 'lateralraise': 15, 'seatedcurl': 25, 'frenchpress': 30}
    PD = {'cgpress': (5, 10, 40), 'floorfly': (3, 12, 25), 'gorillarow': (4, 10, 45), 'pendlayrow': (3, 8, 95)}  # same as last time on the Workout screen
    P = lambda k: preset.get(k, PD.get(k, (3, 10, START[k])))
    def wstep(f, lab, d, n):
        return (f'<div class="col g4 grow"><span class="lbl" style="text-align: center">{lab}</span><div class="row g6">'
                f'<button type="button" class="ib" data-f="{f}" data-d="-{d}" onClick="{{{{ wsStep }}}}" aria-label="Less {lab.lower()} for set {n}" style="width: 48px; height: 48px; background: #FF7A1A">{ic("minus", 24, 2.6)}</button>'
                f'<span class="ws-{f} d grow" style="text-align: center; font-size: 28px; min-width: 40px">__{f}__</span>'
                f'<button type="button" class="ib" data-f="{f}" data-d="{d}" onClick="{{{{ wsStep }}}}" aria-label="More {lab.lower()} for set {n}" style="width: 48px; height: 48px; background: #FF7A1A">{ic("plus", 24, 2.6)}</button></div></div>')
    def wkcard(k, n):
        ex4 = ['cgpress', 'floorfly', 'gorillarow', 'pendlayrow']
        data = [(l, w, r) for l, w, r, _ in EXLOG[ex4.index(k)][0]] if k in ex4 else [(f'{START[k]} × 10', START[k], 10)] * 3
        full = data + [(None, data[-1][1], data[-1][2])] * (10 - len(data))
        rows = ''
        for i_, (last, w, r) in enumerate(full):
            m = i_ + 1; extra = last is None
            sub = 'New set, starts like the set before it' if extra else f'Last time {last}'
            rows += (f'<div class="ws{" ws-off" if extra else ""}"{' style="display: none"' if extra else ''}>'
                     f'<button type="button" class="ws-row row g12" onClick="{{{{ wsOpen }}}}" aria-expanded="false" aria-label="Set {m}: change weight and reps" style="width: 100%; min-height: 56px; padding: 6px 10px; border-radius: 12px; border: 1px solid #2B2B2B; background: #1C1C1C; text-align: left; color: inherit">'
                     f'<span class="d t2" style="width: 24px; text-align: center">{m}</span><span class="col grow"><span class="ws-v d t2">{w} lb × {r}</span><span class="xs mute">{sub}</span></span>'
                     f'<span class="xs b" style="color: #FFA35C">Edit</span></button>'
                     f'<div class="ws-x col g12" style="display: none; padding: 12px; border-radius: 12px; border: 2px solid #FF7A1A; background: rgba(255,122,26,.1)">'
                     f'<button type="button" class="row between" onClick="{{{{ wsOpen }}}}" aria-label="Close set {m}" style="width: 100%; min-height: 44px; text-align: left; color: inherit; background: none; border: 0; padding: 0"><span class="d t2">Set {m}</span><span class="sm mute">{sub}</span></button>'
                     f'<div class="row g12">{wstep("w", "Weight (lb)", 5, m).replace("__w__", str(w))}{wstep("r", "Reps", 1, m).replace("__r__", str(r))}</div>'
                     f'<button type="button" class="btn quiet s" onClick="{{{{ wsOpen }}}}">Done with set {m}</button></div></div>')
        summ = f'{len(data)} sets: ' + ', '.join(f'{w} × {r}' for _, w, r in data)
        return (f'<div class="wk card col g12" data-x="{k}" style="padding: 12px">'
                f'<button type="button" class="wk-h row g12" onClick="{{{{ wkOpen }}}}" aria-expanded="false" aria-label="Show or hide the sets for {n}" style="width: 100%; text-align: left; color: inherit; background: none; border: 0; padding: 0; min-height: 57px">{img(k, "", "thumb", "width: 76px; height: 57px; flex: none")}'
                f'<span class="col grow" style="min-width: 0"><span class="b">{n}</span><span class="wk-sum xs mute">{summ}</span></span><span class="wk-chev" style="display: flex; color: #FFA35C; flex: none">{ic("chev", 24, 2.4)}</span></button>'
                f'<div class="wk-b col g8" style="display: none"><div class="row between g12"><span class="sm mute">Tap a set to change its weight and reps.</span>'
                f'<div class="row g8"><button type="button" class="ib" aria-label="One fewer set for {n}" data-d="-1" onClick="{{{{ wkN }}}}">{ic("minus", 20)}</button><span class="wk-n d t2" role="status" style="min-width: 62px; text-align: center; white-space: nowrap">{len(data)} sets</span>'
                f'<button type="button" class="ib" aria-label="One more set for {n}" data-d="1" onClick="{{{{ wkN }}}}">{ic("plus", 20)}</button></div></div>{rows}</div></div>')
    wk = ''.join(wkcard(k, n) for k, n, ms, g, s_, gp in TODAYS)
    foot2 = (f'<div class="col g8" style="position: sticky; bottom: {96 if size == "phone" else 16}px; z-index: 4; padding: 10px; border-radius: 16px; background: rgba(20,20,20,.96); border: 1px solid rgba(255,122,26,.55); box-shadow: 0 10px 28px rgba(0,0,0,.7)">'
             f'<div class="row g8"><label for="st-1" class="btn quiet" style="flex: 1">{ic("plus", 20)}Add more</label>'
             f'<a href="{href("Player", size)}" class="btn pri" style="flex: 1.4" onClick="{{{{ gStart }}}}">Start workout{ic("next", 20, 2.4)}</a></div></div>')
    dfgear, dfbox = df_parts()
    wname = (f'<div class="fld"><label class="lbl" for="wn">Workout name (optional)</label><input id="wn" class="inp" maxlength="40" placeholder="{"Chest and Back" if preset else "Chest, Back, Shoulders, Arms"} · Tue, Dec 1">'
             '<span class="xs mute">Leave it blank and it is saved as the muscle groups and the date.</span></div>')
    step2 = (f'<div class="col g12"{' style="padding: 0 16px"' if size == 'phone' else ''}>{loaded}{svok}{wname}<div class="col g4"><div class="row between g12"><h2 class="d t2">Your workout: <span class="pkn"></span> exercises</h2>{dfgear}</div>'
             f'<span class="sm mute">Tap an exercise to open its sets. Set how many sets, then tap any set to change its weight and reps. Opening another exercise closes the one you had open and keeps its numbers. The Workout screen shows exactly these sets. The gear sets your standard sets and reps.</span></div>{dfbox}'
             f'<div class="{"col g8" if size == "phone" else "grid g16"}"{"" if size == "phone" else ' style="grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start"'}>{wk}</div>{foot2}</div>')
    if size == 'phone':
        rows = ''.join(f'<div class="xrow" data-g="{gp}" data-e="{g.lower()}" style="position: relative"><label class="pick" style="border-radius: 12px"><input type="checkbox" name="x" value="{k}"{ck(k)} aria-label="{n}">{band}'
                       f'<span class="row g12 top" style="padding: 10px 44px 10px 10px">{img(k, "", "thumb", "width: 104px; height: 78px; flex: none")}'
                       f'<span class="col g6 grow"><span class="b">{n}</span><span class="row wrap g4">{mtags(ms[:2])}{'<span class="tag plain">+1</span>' if len(ms) > 2 else ''}</span><span class="xs mute">{g}</span><span class="xs hint">Tap to pick</span></span></span></label>'
                       f'<div style="position: absolute; top: 2px; right: 2px">{favstar(st, n)}</div>{more(n)}</div>'
                       for k, n, ms, g, st, gp in TODAYS)
        body = (f'<form class="day col" style="position: relative" onClick="{{{{ gSave }}}}" onChange="{{{{ gSave }}}}" onInput="{{{{ gSave }}}}">{st}'
                f'<div class="step0 col g20">{topbar(size, "Pick muscle groups")}<div class="col g16" style="padding: 0 16px">{searchbox(ph="Search muscle groups and exercises")}{saved0}{ask0}{day_tiles(size, 2, groups)}{note0}{foot0}</div></div>'
                f'<div class="step1 col g20">{hdr1}<div class="col g16" style="padding: 0 16px">{today_bar(size, True)}{which}{count}<div class="col g8">{rows}</div>{none}{none2}{ad_banner(size)}{foot}</div></div>'
                f'<div class="step2 col g20">{hdr2}{step2}</div></form>')
        return page(size, 'Group', TITLES[start], body, 'Group', resume=False, scroll=True, script=GSCRIPT)
    cols = 3
    cards = ''.join(f'<div class="xrow" data-g="{gp}" data-e="{g.lower()}" style="position: relative"><label class="pick"><input type="checkbox" name="x" value="{k}"{ck(k)} aria-label="{n}">{band}'
                    f'<span style="position: relative; display: block">{img(k, "", "thumb", "width: 100%; aspect-ratio: 16 / 10; border-radius: 0; display: block")}</span>'
                    f'<span class="col g8" style="padding: 12px 14px 34px"><span class="b" style="font-size: 17px">{n}</span>'
                    f'<span class="row wrap g4">{mtags(ms)}</span><span class="xs mute">{g}</span><span class="xs hint">Click to pick</span></span></label>'
                    f'<div style="position: absolute; top: 4px; right: 4px">{favstar(st, n)}</div>{more(n)}</div>' for k, n, ms, g, st, gp in TODAYS)
    grid = f'<div class="grid g16 grow" style="grid-template-columns: repeat({cols}, minmax(0, 1fr))">{cards}</div>'
    if size == 'tablet':
        body = (f'<form class="day col" style="position: relative" onClick="{{{{ gSave }}}}" onChange="{{{{ gSave }}}}" onInput="{{{{ gSave }}}}">{st}'
                f'<div class="step0 col g20">{topbar(size, "Pick muscle groups")}{saved0}{ask0}{day_tiles(size, 3, groups)}{note0}{foot0}</div>'
                f'<div class="step1 col g20">{hdr1}{today_bar(size, True)}{which}{count}{grid}{none}{none2}{ad_banner(size)}{foot}</div>'
                f'<div class="step2 col g20">{hdr2}{step2}</div></form>')
    else:
        checks = ''.join(f'<label class="row g12" style="height: 44px"><span class="chk{" on" if g == "All" else ""}" style="width: 24px; height: 24px; border-radius: 6px">{ic("check", 16, 2.6)}</span>{g}</label>' for g in GEAR)
        filt = (f'<aside class="card pad col g16" style="width: 248px; flex: none"><h2 class="d t3">Equipment</h2><div class="col">{checks}</div><div class="line"></div>'
                f'<label class="row between g12"><span class="b">Starred only</span><span class="sw"></span></label></aside>')
        body = (f'<form class="day col" style="position: relative" onClick="{{{{ gSave }}}}" onChange="{{{{ gSave }}}}" onInput="{{{{ gSave }}}}">{st}'
                f'<div class="step0 col g20">{topbar(size, "Pick muscle groups")}{saved0}{ask0}{day_tiles(size, 5, groups)}{note0}{foot0}</div>'
                f'<div class="step1 col g20">{hdr1}{today_bar(size, True)}<div class="row top g24">{filt}<div class="col g16 grow">{which}{count}{grid}{none}{none2}{ad_banner(size)}{foot}</div></div></div>'
                f'<div class="step2 col g20">{hdr2}{step2}</div></form>')
    return page(size, 'Group', f'{TITLES[start]} ({size})', body, 'Group', resume=False, scroll=True, script=GSCRIPT)


TODAY = ('Chest', 'Back')


def today_bar(size, change=False):
    names = ''.join(f'<span class="tg tag plain" data-g="{g}" style="color: #FFFFFF">{g}</span>' for g, _, _ in GROUPS)
    return (f'<div class="row g12" role="status" style="padding: 8px 8px 8px 14px; border-radius: 12px; background: rgba(255,122,26,.12); border: 1px solid rgba(255,122,26,.45)">'
            f'<span class="col grow" style="min-width: 0"><span class="row wrap g6"><span class="b">Today:</span>{names}<span class="tgall b">all muscle groups</span></span><span class="xs mute">Changing groups keeps your picks. Starts fresh tomorrow.</span></span>'
            f'<label for="st-0" class="chip" style="flex: none">Change</label></div>')


def day_tiles(size, cols, on=()):
    out = [f'<div class="grid g12" style="grid-template-columns: repeat({cols}, minmax(0, 1fr))">']
    for n, k, st in GROUPS:
        out.append(f'<div class="tile" style="position: relative"><label class="pick"><input type="checkbox" name="g" value="{n}"{" checked" if n in on else ""} aria-label="{n}">'
                   f'{img(k, "", "thumb", "width: 100%; aspect-ratio: 4 / 3; border-radius: 0; display: block")}'
                   f'<span class="d t3" style="display: block; padding: 10px 12px 12px; font-size: 22px; font-weight: 700">{n}</span>'
                   f'<span class="pk">{ic("check", 16, 2.8)}</span></label>'
                   f'<div style="position: absolute; top: 4px; right: 4px">{favstar(st, n)}</div></div>')
    out.append('</div>')
    return ''.join(out)


REPLAN = {'cgpress': (4, 8, 50), 'floorfly': (3, 12, 25), 'gorillarow': (4, 10, 45), 'pendlayrow': (3, 8, 105)}
RECENT = [('Fri, Nov 28', 'Chest and Back', 4, '52 min'), ('Wed, Nov 26', 'Heavy leg day', 5, '61 min', 'Legs and Glutes'), ('Mon, Nov 24', 'Shoulders and Arms', 6, '48 min'),
          ('Sat, Nov 22', 'Chest and Back', 4, '55 min'), ('Thu, Nov 20', 'Legs', 4, '44 min'), ('Tue, Nov 18', 'Arms and Core', 5, '39 min'),
          ('Sun, Nov 16', 'Chest, Shoulders', 5, '58 min'), ('Fri, Nov 14', 'Back and Arms', 5, '50 min'), ('Wed, Nov 12', 'Legs and Glutes', 5, '63 min'), ('Mon, Nov 10', 'Chest and Back', 4, '47 min')]


def repeat(size):
    return group(size, preset=REPLAN, groups=('Chest', 'Back'))


def recent(size):
    rows = ''.join(f'<a href="{href("Repeat", size)}" class="lrow" style="min-height: 60px"><span class="col grow" style="min-width: 0"><span class="b">{g}</span>'
                   f'<span class="sm mute">{(_[0] + " · ") if _ else ""}{d} · {n} exercises · {m}</span></span><span class="row g4 sm b" style="color: #FFA35C; flex: none">Use this{ic("next", 18, 2.4)}</span></a>'
                   for d, g, n, m, *_ in RECENT)
    grid = f'<div class="col g8">{rows}</div>' if size == 'phone' else f'<div class="grid g12" style="grid-template-columns: repeat(2, minmax(0, 1fr))">{rows}</div>'
    return (f'<section class="col g12" aria-label="Recent workouts"><div class="col g4"><h2 class="d t2">Or repeat a recent workout</h2>'
            f'<span class="sm mute">Your last 10 workouts, by the name you gave them, or by muscle groups and date if you left the name blank. Pick one and it loads the same exercises, sets, reps and weight for you to review.</span></div>{grid}</section>')


def exercises(size):
    return group(size, start=0, groups=())


# ------------------------------------------------------------------ Exercise (player)
V3D_JS = '/_blob/0574a334205d24baad76ae72d79a4f79'
V3D_GLBS = ['/_blob/065149e0da5c29552dac27c0f0e38726', '/_blob/7eb53073ee6b6b21ed8090df8b185f33',
            '/_blob/da73474234f56284e8d6ab4e56c03abe', '/_blob/c70f8641aff7c4195c2b273c3f9443de']
# The four test exercises on the Exercise page: name, still image, working muscles
EX4 = [('Close-grip dumbbell press', 'hero', [('Chest', 1), ('Triceps', 1), ('Front delts', 0)]),
       ('Dumbbell floor fly', 'floorfly', [('Chest', 1), ('Front delts', 0), ('Biceps', 0)]),
       ('Dumbbell gorilla row', 'gorillarow', [('Lats', 1), ('Upper back', 1), ('Biceps', 0)]),
       ('Pendlay row', 'pendlayrow', [('Upper back', 1), ('Lats', 1), ('Lower back', 0)])]

PSCRIPT = """class Component extends DCLogic {
  pApply() {
    let o = null; try { o = JSON.parse(window.localStorage.getItem('gymbro.pick') || 'null'); } catch (e) { o = null; }
    if (!o || !o.v) return;
    const keys = ['cgpress', 'floorfly', 'gorillarow', 'pendlayrow'], def = { cgpress: [10, 40], floorfly: [12, 25], gorillarow: [10, 45], pendlayrow: [8, 95] };
    document.querySelectorAll('.exv[data-ex]').forEach((sec) => {
      if (!sec.querySelector('.st-count')) return;
      const k = keys[Number(sec.getAttribute('data-ex'))], v = o.v[k]; if (!v) return;
      const sig = JSON.stringify(v); if (sec.__pSig === sig) return; sec.__pSig = sig;
      const all = Array.prototype.slice.call(sec.querySelectorAll('.st'));
      const n = Math.min(all.length, Math.max(1, Number(v.sets) || 0)); if (!Number(v.sets)) return;
      all.forEach((st, i) => {
        const on = i < n; st.classList.toggle('st-off', !on); st.style.display = on ? '' : 'none';
        const x = v.rows && v.rows[i]; if (x) { st.querySelector('.st-w').value = x[0]; st.querySelector('.st-r').value = x[1]; }
        this.stShow(st, false);
      });
      sec.querySelector('.st-count').textContent = n + (n === 1 ? ' set' : ' sets');
      this.stLive(all[0]);
    });
  }
  dfSet(x, on) { x.setAttribute('aria-checked', on ? 'true' : 'false'); x.style.borderColor = on ? '#FF7A1A' : '#2B2B2B'; x.style.background = on ? 'rgba(255,122,26,.12)' : '#1C1C1C'; x.querySelector('.chk').classList.toggle('on', on); }
  dfSave(box) {
    const is = (m) => box.querySelector('.df-mode[data-m="' + m + '"]').getAttribute('aria-checked') === 'true';
    const o = { last: is('last'), std: is('std'), sets: box.querySelector('.df-v[data-f="sets"]').textContent, reps: box.querySelector('.df-v[data-f="reps"]').textContent };
    try { window.localStorage.setItem('gymbro.defaults', JSON.stringify(o)); } catch (e) { /* storage not available: kept only while this screen is open */ }
    this.dfAll(o);
    const m = box.querySelector('.df-msg'); m.style.display = 'block'; const n = o.sets + ' sets of ' + o.reps + ' reps';
    m.textContent = o.last && o.std ? 'Saved. An exercise you have done before starts from last time. An exercise you have never done starts at ' + n + '.'
      : o.last ? 'Saved. An exercise you have done before starts from last time. An exercise you have never done starts empty, and you fill it in.'
      : 'Saved. Every exercise starts at ' + n + ', even if you have done it before.';
  }
  dfAll(o) {
    document.querySelectorAll('.df').forEach((box) => {
      ['sets', 'reps'].forEach((f) => { if (o[f]) box.querySelector('.df-v[data-f="' + f + '"]').textContent = o[f]; });
      box.querySelectorAll('.df-mode').forEach((x) => this.dfSet(x, !!o[x.getAttribute('data-m')]));
    });
  }
  dfBoot() { let o = null; try { o = JSON.parse(window.localStorage.getItem('gymbro.defaults') || 'null'); } catch (e) { o = null; } if (o && typeof o.last === 'boolean') this.dfAll(o); }
  pNew() {
    let a = null, t = null; try { a = window.localStorage.getItem('gymbro.active'); t = window.localStorage.getItem('gymbro.started'); } catch (e) { return; }
    const sig = a + '|' + t; if (this.__pW === undefined) { this.__pW = sig; return; } if (this.__pW === sig) return; this.__pW = sig;
    document.querySelectorAll('.exv[data-ex]').forEach((sec) => { if (!sec.querySelector('.st-count')) return; sec.querySelectorAll('.st-chk').forEach((c) => c.classList.remove('on')); const st = sec.querySelector('.st'); if (st) this.stLive(st); });
  }
  pBoot() {
    if (this.__pBooted) return; this.__pBooted = true;
    setTimeout(() => { this.pApply(); this.dfBoot(); this.pNew(); }, 300);
    window.addEventListener('storage', () => { this.pApply(); this.dfBoot(); this.pNew(); });
  }
  componentDidMount() { this.pBoot(); }
  renderVals() {
    this.pBoot();
    return {
      goPick: (e) => { try { window.localStorage.setItem('gymbro.step', e.currentTarget.getAttribute('data-step')); } catch (err) { /* opens at the saved step */ } },
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      nav: (e) => this.wsNav(e),
      play: (e) => this.v3dToggle(e),
      cam: (e) => this.v3dCam(e),
      speed: (e) => this.v3dSpeed(e),
      setOpen: (e) => this.stOpen(e),
      setStep: (e) => this.stStep(e),
      setDone: (e) => this.stDone(e),
      recClose: (e) => { e.currentTarget.closest('.st-rec').style.display = 'none'; },
      recMore: (e) => { const b = e.currentTarget, l = b.parentElement.querySelector('.st-rec-list'), open = l.style.display === 'none'; l.style.display = open ? 'block' : 'none'; b.setAttribute('aria-expanded', open ? 'true' : 'false'); },
      dfOpen: (e) => {
        const sec = e.currentTarget.closest('.exv'), box = sec.querySelector('.df'); const on = box.style.display === 'none';
        box.style.display = on ? 'flex' : 'none'; sec.querySelector('.df-gear').setAttribute('aria-expanded', on ? 'true' : 'false');
        if (on) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      },
      dfMode: (e) => {
        const b = e.currentTarget, box = b.closest('.df'); const on = b.getAttribute('aria-checked') !== 'true';
        if (!on && box.querySelectorAll('.df-mode[aria-checked="true"]').length < 2) {
          const m = box.querySelector('.df-msg'); m.style.display = 'block'; m.textContent = 'Keep at least one of the two on, so every exercise has numbers to start from.'; return;
        }
        this.dfSet(b, on); this.dfSave(box);
      },
      dfStep: (e) => {
        const b = e.currentTarget, box = b.closest('.df'), f = b.getAttribute('data-f');
        const el = box.querySelector('.df-v[data-f="' + f + '"]'); const max = f === 'sets' ? 10 : 30;
        el.textContent = String(Math.min(max, Math.max(1, Number(el.textContent) + Number(b.getAttribute('data-d')))));
        this.dfSave(box);
      },
      dfApply: (e) => {
        const box = e.currentTarget.closest('.df');
        const sets = Number(box.querySelector('.df-v[data-f="sets"]').textContent), reps = Number(box.querySelector('.df-v[data-f="reps"]').textContent);
        const keys = ['cgpress', 'floorfly', 'gorillarow', 'pendlayrow']; let o = null, n = 0;
        try { o = JSON.parse(window.localStorage.getItem('gymbro.pick') || 'null'); } catch (err) { o = null; }
        document.querySelectorAll('.exv[data-ex]').forEach((sec) => {
          if (!sec.querySelector('.st-count')) return; n += 1;
          const all = Array.prototype.slice.call(sec.querySelectorAll('.st')), rows = [];
          all.forEach((st, i) => { const on = i < sets; st.classList.toggle('st-off', !on); st.style.display = on ? '' : 'none'; if (!st.querySelector('.st-chk').classList.contains('on')) st.querySelector('.st-r').value = reps; this.stShow(st, false); if (on) rows.push([Number(st.querySelector('.st-w').value) || 0, Number(st.querySelector('.st-r').value) || reps]); });
          sec.querySelector('.st-count').textContent = sets + (sets === 1 ? ' set' : ' sets');
          this.stLive(all[0]);
          if (o && o.v) o.v[keys[Number(sec.getAttribute('data-ex'))]] = { sets: String(sets), rows: rows };
        });
        if (o && o.v) { try { window.localStorage.setItem('gymbro.pick', JSON.stringify(o)); } catch (err) { /* stays on this screen only */ } }
        const m = box.querySelector('.df-msg'); m.style.display = 'block';
        m.textContent = "Done. Today's " + n + ' exercises are now ' + sets + ' sets of ' + reps + ' reps. Weights and sets you already checked off did not change.';
      },
      setsN: (e) => {
        const sec = e.currentTarget.closest('.exv'), d = Number(e.currentTarget.getAttribute('data-d'));
        const all = Array.prototype.slice.call(sec.querySelectorAll('.st')), on = all.filter((x) => !x.classList.contains('st-off'));
        const msg = sec.querySelector('.st-msg');
        if (d > 0) { const nx = all[on.length]; if (!nx) return; nx.classList.remove('st-off'); nx.style.display = ''; msg.textContent = nx.__was ? 'Set ' + (on.length + 1) + ' is back, exactly as it was.' : ''; nx.__was = false; }
        else { if (on.length <= 1) return; const last = on[on.length - 1]; this.stShow(last, false); last.classList.add('st-off'); last.style.display = 'none'; last.__was = true;
          msg.textContent = 'Set ' + on.length + ' removed' + (last.querySelector('.st-chk').classList.contains('on') ? ', including the lift you logged' : '') + '. Tap plus to bring it back exactly as it was.'; }
        msg.style.display = msg.textContent ? 'block' : 'none';
        const k = sec.querySelectorAll('.st:not(.st-off)').length;
        sec.querySelector('.st-count').textContent = k + (k === 1 ? ' set' : ' sets');
        this.stLive(sec.querySelector('.st'));
      },
      statPick: (e) => this.statSet(e.currentTarget.closest('.stx'), Number(e.currentTarget.getAttribute('data-i'))),
      statSlide: (e) => this.statSet(e.currentTarget.closest('.stx'), Number(e.currentTarget.value)),
      altPick: (e) => this.altPick(e),
      altDo: (e) => this.altDo(e),
      cmPost: (e) => this.cmPost(e),
      cmLike: (e) => this.cmLike(e)
    };
  }
  statSet(sec, i) {
    const all = JSON.parse(sec.getAttribute('data-st'));
    const d = Object.assign({}, all[i]), n = all.length - 1, pct = (100 * i / n).toFixed(3) + '%';
    sec.setAttribute('data-i', i);
    const live = JSON.parse(sec.getAttribute('data-live') || '{"n":0}');
    if (live.n > 0) {
      if (i > 0) {
        d.v = d.v.slice(0, -1).concat([live.w]); if (d.r) d.r = d.r.slice(0, -1).concat([live.r]);
        const up = live.w - d.v[0];
        d.cmp = up > 0 ? 'Today you are ' + up + ' lb above where this range started.' : up < 0 ? 'Today you are ' + (-up) + ' lb below where this range started, so far.' : 'Today matches where this range started.';
        const cur = Number(d.best.split(' ')[0]);
        if (live.w > cur) { d.best = live.w + ' \u00d7 ' + live.r; d.orm = Math.round(live.w * (1 + live.r / 30)) + ' lb'; }
      } else {
        if (live.s && live.s.length) { d.v = live.s; if (live.rs && live.rs.length === live.s.length) d.r = live.rs; }
        d.best = live.w + ' \u00d7 ' + live.r; d.orm = Math.round(live.w * (1 + live.r / 30)) + ' lb';
        d.cmp = 'Today: ' + live.n + ' of ' + live.m + ' sets done, top set ' + live.w + ' \u00d7 ' + live.r + '.';
      }
    }
    sec.querySelector('.st-today').textContent = live.n > 0
      ? 'Today so far: ' + live.n + ' of ' + live.m + ' sets done, top set ' + live.w + ' \u00d7 ' + live.r + '.'
      : 'Today so far: no sets done yet. Check off a set and these stats update.';
    sec.querySelector('.sl-fill').style.width = pct;
    sec.querySelector('.sl-knob').style.left = pct;
    sec.querySelector('.sl-text').textContent = d.t;
    const inp = sec.querySelector('.sl-in');
    if (Number(inp.value) !== i) inp.value = i;
    sec.querySelectorAll('.sl-tick').forEach((t, k) => { t.style.background = k <= i ? '#FFFFFF' : '#5A5A5A'; });
    sec.querySelectorAll('.sl-lab').forEach((b, k) => { b.style.color = k === i ? '#FF7A1A' : '#A3A3A3'; b.style.fontWeight = k === i ? 700 : 400; });
    sec.querySelector('.st-best').textContent = d.best;
    sec.querySelector('.st-orm').textContent = d.orm;
    sec.querySelector('.st-ses').textContent = d.ses;
    sec.querySelector('.st-cmp').textContent = d.cmp;
    sec.querySelector('.st-note').textContent = d.note;
    const nb = d.v.length, R = d.r && d.r.length === nb ? d.r : null, h = R ? 150 : 110, mx = Math.max.apply(null, d.v), lo = Math.min.apply(null, d.v) * 0.6, pad = nb > 8 ? 2 : 4, C = '#2FD1C0';
    const rlo = R ? Math.min.apply(null, R) : 0, rhi = R ? Math.max.apply(null, R) : 0;
    const ry = (r) => (rhi === rlo ? 32 : Math.round(48 - (r - rlo) / (rhi - rlo) * 32));
    const box = sec.querySelector('.st-bars');
    while (box.firstChild) box.removeChild(box.firstChild);
    const mk = (tag, cls, css, text) => { const el = document.createElement(tag); el.className = cls; el.style.cssText = css; if (text !== undefined) el.textContent = text; return el; };
    const rowA = mk('div', 'row', 'position:relative;align-items:flex-end;height:' + h + 'px');
    const rowB = mk('div', 'row', '');
    if (R) {
      const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), pl = document.createElementNS(NS, 'polyline');
      svg.setAttribute('viewBox', '0 0 ' + nb * 100 + ' ' + h); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
      svg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:' + h + 'px;pointer-events:none;z-index:1';
      pl.setAttribute('points', R.map((r, k) => (k * 100 + 50) + ',' + (ry(r) + 7)).join(' ')); pl.setAttribute('fill', 'none'); pl.setAttribute('stroke', C); pl.setAttribute('stroke-width', '2'); pl.setAttribute('vector-effect', 'non-scaling-stroke');
      svg.appendChild(pl); rowA.appendChild(svg);
    }
    d.v.forEach((v, k) => {
      const col = mk('div', 'col grow g4', 'position:relative;align-items:center;justify-content:flex-end;height:100%;padding:0 ' + pad + 'px;min-width:0;flex-basis:0');
      if (R) {
        const dot = mk('span', 'col', 'position:absolute;left:50%;top:' + ry(R[k]) + 'px;transform:translate(-50%,-50%);align-items:center;gap:1px;z-index:2');
        dot.appendChild(mk('span', 'xs b', 'color:' + C + ';line-height:1;text-shadow:0 0 4px #000,0 0 4px #000', R[k]));
        dot.appendChild(mk('span', '', 'width:9px;height:9px;border-radius:50%;background:' + C + ';border:2px solid #121212'));
        col.appendChild(dot);
      }
      col.appendChild(mk('span', 'xs b', 'white-space:nowrap', v));
      col.appendChild(mk('div', 'bar' + (k === nb - 1 ? ' on' : ''), 'width:100%;height:' + Math.max(8, Math.round((v - lo) / ((mx - lo) || 1) * ((h - 22) * (R ? 0.55 : 1)))) + 'px'));
      rowA.appendChild(col);
      rowB.appendChild(mk('span', 'xs mute grow', 'text-align:center;white-space:nowrap;overflow:hidden;padding:0 ' + pad + 'px;min-width:0;flex-basis:0', d.l[k]));
    });
    box.appendChild(rowA); box.appendChild(rowB);
    if (R) {
      const lg = mk('div', 'row wrap g12 xs', 'padding-top:2px');
      const a1 = mk('span', 'row g6', ''); a1.appendChild(mk('span', '', 'width:12px;height:12px;border-radius:3px;background:var(--acc,#FF7A1A)')); a1.appendChild(document.createTextNode('Pounds (bars)'));
      const a2 = mk('span', 'row g6', ''); a2.appendChild(mk('span', '', 'width:16px;height:2px;background:' + C)); a2.appendChild(mk('span', '', 'width:9px;height:9px;border-radius:50%;background:' + C + ';margin-left:-10px')); a2.appendChild(document.createTextNode('Reps (line)'));
      lg.appendChild(a1); lg.appendChild(a2); box.appendChild(lg);
    }
  }
  altPick(e) {
    const b = e.currentTarget, box = b.closest('.altx'), was = b.classList.contains('pkd');
    box.querySelectorAll('.alt').forEach((o) => { o.classList.remove('pkd'); o.setAttribute('aria-pressed', 'false'); });
    if (!was) { b.classList.add('pkd'); b.setAttribute('aria-pressed', 'true'); }
    box.querySelector('.alt-bar').style.display = was ? 'none' : 'flex';
    box.querySelector('.alt-name').textContent = b.getAttribute('data-n');
    box.querySelector('.alt-msg').textContent = '';
  }
  altDo(e) {
    const box = e.currentTarget.closest('.altx');
    const name = box.querySelector('.alt-name').textContent;
    const cur = __NAMES__[Number(box.getAttribute('data-ex'))];
    box.querySelector('.alt-msg').textContent = (e.currentTarget.getAttribute('data-a') === 'swap'
      ? name + ' replaces ' + cur + ' in today\u2019s workout.' : name + ' is added to today\u2019s workout.') + ' This mockup keeps showing the four test exercises.';
  }
  cmPost(e) {
    const box = e.currentTarget.closest('.cmx');
    const inp = box.querySelector('.cm-in'), msg = box.querySelector('.cm-msg');
    const text = (inp.value || '').trim();
    if (!text) { msg.textContent = 'Type a comment first.'; msg.style.display = 'block'; inp.focus(); return; }
    const mk = (tag, cls, css, t) => { const el = document.createElement(tag); el.className = cls; el.style.cssText = css || ''; if (t !== undefined) el.textContent = t; return el; };
    const art = mk('article', 'card pad col g8', 'border-color:#FF7A1A');
    const head = mk('div', 'row g8');
    head.appendChild(mk('span', 'av', 'width:36px;height:36px', 'Y'));
    head.appendChild(mk('span', 'b', '', 'You'));
    head.appendChild(mk('span', 'xs mute', '', 'just now'));
    art.appendChild(head);
    art.appendChild(mk('p', 'sm', 'color:#E3E3E3', text));
    const list = box.querySelector('.cm-list');
    list.insertBefore(art, list.firstChild);
    inp.value = '';
    const n = list.querySelectorAll('article').length;
    box.querySelector('.cm-n').textContent = n;
    box.querySelector('.cm-w').textContent = n === 1 ? 'comment' : 'comments';
    msg.textContent = 'Your comment is posted.'; msg.style.display = 'block';
  }
  cmLike(e) {
    const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.classList.toggle('on', on);
    b.querySelector('.cm-k').textContent = Number(b.getAttribute('data-n')) + (on ? 1 : 0);
  }
  stShow(st, open) {
    const w = st.querySelector('.st-w'), r = st.querySelector('.st-r');
    st.querySelector('.st-v').textContent = (Number(w.value) || 0) + ' lb \u00d7 ' + (Number(r.value) || 1);
    st.querySelector('.st-x').style.display = open ? 'flex' : 'none';
    const row = st.querySelector('.st-row');
    row.style.display = open ? 'none' : 'flex';
    row.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  stOpen(e) {
    const st = e.currentTarget.closest('.st');
    const open = st.querySelector('.st-x').style.display === 'none';
    st.parentElement.querySelectorAll('.st').forEach((o) => this.stShow(o, o === st && open));
    this.stLive(st);
  }
  stStep(e) {
    const inp = e.currentTarget.parentElement.querySelector('input');
    const min = inp.classList.contains('st-w') ? 0 : 1;
    inp.value = Math.max(min, (Number(inp.value) || 0) + Number(e.currentTarget.getAttribute('data-d')));
  }
  stDone(e) {
    const st = e.currentTarget.closest('.st');
    st.querySelector('.st-chk').classList.add('on');
    this.stShow(st, false);
    this.stLive(st);
    this.stRec(st);
  }
  stRec(st) {
    const ex = st.closest('.exv'), box = ex.querySelector('.st-rec'); if (!box) return;
    const w = Number(st.querySelector('.st-w').value) || 0, best = Number(ex.getAttribute('data-best')) || 0;
    if (w <= best) return;
    const name = ((ex.querySelector('.ex-name') || {}).textContent || 'this exercise').toLowerCase();
    const held = w - best > 20;
    box.querySelector('.st-rec-h').textContent = 'New record for you!';
    box.querySelector('.st-rec-s').textContent = 'Heaviest ' + name + ': ' + w + ' lb, up from ' + best + ' lb.' + (held ? ' Possible world record. Pending review.' : '');
    box.querySelector('.st-rec-list').textContent = 'New 90 day record: heaviest ' + name + '.';
    box.querySelector('.st-rec-list').style.display = 'none';
    box.querySelector('.st-rec-more').setAttribute('aria-expanded', 'false');
    box.style.display = 'flex';
    ex.setAttribute('data-best', String(w));
  }
  stLive(st) {
    const sets = st.closest('.exv');
    const root = st.closest('.r') || document;
    const sec = root.querySelector('.stx[data-ex="' + sets.getAttribute('data-ex') + '"]');
    if (!sec) return;
    const rows = Array.prototype.slice.call(sets.querySelectorAll('.st:not(.st-off)'));
    const live = { n: 0, m: rows.length, w: 0, r: 0, s: [], rs: [] };
    rows.forEach((row) => {
      const w = Number(row.querySelector('.st-w').value) || 0, r = Number(row.querySelector('.st-r').value) || 1;
      live.s.push(w); live.rs.push(r);
      if (!row.querySelector('.st-chk').classList.contains('on')) return;
      live.n += 1;
      if (w > live.w || (w === live.w && r > live.r)) { live.w = w; live.r = r; }
    });
    sec.setAttribute('data-live', JSON.stringify(live));
    this.statSet(sec, Number(sec.getAttribute('data-i') || 3));
  }
  wsNav(e) {
    const names = __NAMES__;
    const n = names.length;
    const go = e.currentTarget.getAttribute('data-go');
    if (go !== null && Number(go) === (this._ex || 0)) return;
    this._ex = go !== null ? Number(go) : ((this._ex || 0) + Number(e.currentTarget.getAttribute('data-step')) + n) % n;
    const i = this._ex;
    const root = e.currentTarget.closest('.r') || document;
    const ws = root.querySelector('.ws');
    ws.querySelector('.ws-n').textContent = 'Exercise ' + (i + 1) + ' of ' + n;
    ws.querySelectorAll('.ws-dot').forEach((d, k) => {
      d.style.width = (k === i ? 22 : 10) + 'px';
      d.style.background = k === i ? '#FF7A1A' : '#4A4A4A';
    });
    const h1 = root.querySelector('h1');
    if (h1) h1.textContent = names[i];
    root.querySelectorAll('.exv').forEach((el) => { el.style.display = Number(el.getAttribute('data-ex')) === i ? (el.getAttribute('data-d') || 'block') : 'none'; });
    root.querySelectorAll('.td').forEach((el) => {
      const on = Number(el.getAttribute('data-ex')) === i;
      el.style.borderColor = on ? '#FF7A1A' : 'rgba(255,122,26,.45)';
      const t = el.querySelector('.td-now');
      if (t) t.style.display = on ? 'inline-flex' : 'none';
    });
    const card = root.querySelector('.v3d-card');
    if (!card) return;
    const box = card.querySelector('.v3d');
    const cv = box.querySelector('canvas');
    if (cv) cv.setAttribute('aria-label', '3D model doing a ' + names[i].toLowerCase() + '. Drag to turn it around.');
    box.querySelectorAll('.v3d-poster').forEach((el) => {
      el.style.display = (!(this._v && this._v.ready) && Number(el.getAttribute('data-ex')) === i) ? 'block' : 'none';
    });
    if (this._v && this._v.ready) this.v3dShow(card, box, i);
  }
  v3dShow(root, box, i) {
    this.v3dSay(box, 'Loading the 3D model');
    return this.v3dModel(root, box, i).then(() => {
      if (this._v && this._v.want === i) this.v3dSay(box, '');
    }).catch(() => {
      if (this._v && this._v.want === i) this.v3dSay(box, 'This 3D model could not load here. Tap Next or Previous to try again.');
    });
  }
  componentWillUnmount() {
    if (this._v && this._v.raf) cancelAnimationFrame(this._v.raf);
    if (this._v && this._v.ro) this._v.ro.disconnect();
    if (this._v && this._v.renderer) this._v.renderer.dispose();
  }
  v3dScript(src) {
    return new Promise((ok, fail) => {
      if (window.THREE && window.THREE.GLTFLoader) return ok();
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => ok();
      s.onerror = () => fail(new Error('script'));
      document.head.appendChild(s);
    });
  }
  v3dSay(box, text) {
    const el = box.querySelector('.v3d-say');
    if (el) { el.textContent = text; el.style.display = text ? 'flex' : 'none'; }
  }
  v3dButton(box, playing) {
    box.querySelector('.v3d-ic-play').style.display = playing ? 'none' : 'block';
    box.querySelector('.v3d-ic-pause').style.display = playing ? 'block' : 'none';
    box.querySelector('.v3d-play').setAttribute('aria-label', playing ? 'Pause the animation' : 'Play the animation');
  }
  v3dToggle(e) {
    const root = e.currentTarget.closest('.v3d-card');
    const box = root.querySelector('.v3d');
    if (this._v && this._v.ready) {
      this._v.playing = !this._v.playing;
      this.v3dButton(box, this._v.playing);
      return;
    }
    if (this._v) return;
    this._v = { playing: true, speed: 1, az: 0.6, cache: {} };
    this.v3dSay(box, 'Loading the 3D model');
    this.v3dInit(root, box).then(() => {
      this.v3dSay(box, '');
      this.v3dButton(box, true);
      if (this._v.cur !== (this._ex || 0)) this.v3dShow(root, box, this._ex || 0);
      this.v3dWarm(box);
    }).catch(() => {
      this._v = null;
      this.v3dSay(box, 'The 3D model could not load here. Tap play to try again.');
    });
  }
  v3dLoad(box, i) {
    const v = this._v;
    if (!v.cache[i]) {
      const url = box.getAttribute('data-glbs').split('|')[i];
      v.cache[i] = fetch(url).then((res) => {
        if (!res.ok) throw new Error('glb');
        return res.arrayBuffer();
      }).then((buf) => new Promise((ok, fail) => new window.THREE.GLTFLoader().parse(buf, '', ok, fail)));
      v.cache[i].catch(() => { delete v.cache[i]; });
    }
    return v.cache[i];
  }
  async v3dWarm(box) {
    // Fetch the other models quietly, one at a time, so Next and Previous feel instant.
    const n = box.getAttribute('data-glbs').split('|').length;
    for (let k = 0; k < n; k++) {
      if (!this._v) return;
      try { await this.v3dLoad(box, k); } catch (err) {}
    }
  }
  async v3dModel(root, box, i) {
    const v = this._v;
    const T = window.THREE;
    v.want = i;
    const gltf = await this.v3dLoad(box, i);
    if (v.want !== i) return;
    if (v.model) v.scene.remove(v.model);
    v.model = gltf.scene;
    v.scene.add(v.model);
    v.mixer = new T.AnimationMixer(v.model);
    const clip = gltf.animations[0];
    if (clip) v.mixer.clipAction(clip).reset().play();
    v.mixer.update(0);
    v.dur = clip ? clip.duration : 0;
    const bb = new T.Box3().setFromObject(v.model);
    v.c = bb.getCenter(new T.Vector3());
    const size = bb.getSize(new T.Vector3());
    v.r = Math.max(size.x, size.y, size.z) * 1.0 + 0.35;
    v.floor.scale.setScalar(v.r * 1.4);
    v.floor.position.set(v.c.x, bb.min.y - 0.002, v.c.z);
    v.controls.target.copy(v.c);
    v.setAz(v.az);
    const end = root.querySelector('.v3d-end');
    if (end) end.textContent = v.mmss(v.dur);
    v.cur = i;
  }
  async v3dInit(root, box) {
    await this.v3dScript(box.getAttribute('data-js'));
    const T = window.THREE;
    const v = this._v;
    const canvas = box.querySelector('canvas');
    const renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    if ('outputEncoding' in renderer) renderer.outputEncoding = T.sRGBEncoding;
    const scene = new T.Scene();
    scene.background = new T.Color(0x14171c);
    scene.add(new T.HemisphereLight(0xffffff, 0x3a3f48, 0.8));
    const sun = new T.DirectionalLight(0xffffff, 0.9);
    sun.position.set(2.5, 4, 3);
    scene.add(sun);
    const floor = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ color: 0x07080a }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);
    const camera = new T.PerspectiveCamera(38, 1, 0.05, 100);
    const controls = new T.OrbitControls(camera, canvas);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    canvas.style.touchAction = 'pan-y';
    canvas.style.cursor = 'grab';
    v.scene = scene; v.floor = floor; v.controls = controls;
    v.mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    v.setAz = (az) => {
      const el = 0.38, c = v.c, r = v.r;
      camera.position.set(c.x + r * Math.sin(az) * Math.cos(el), c.y + r * Math.sin(el), c.z + r * Math.cos(az) * Math.cos(el));
      controls.update();
    };
    await this.v3dModel(root, box, this._ex || 0);
    const fit = () => {
      const w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    fit();
    if (window.ResizeObserver) { v.ro = new ResizeObserver(fit); v.ro.observe(box); }
    const bar = root.querySelector('.v3d-bar');
    const now = root.querySelector('.v3d-now');
    const clock = new T.Clock();
    const tick = () => {
      v.raf = requestAnimationFrame(tick);
      const dt = clock.getDelta();
      if (v.playing && v.mixer) v.mixer.update(dt * v.speed);
      controls.update();
      renderer.render(scene, camera);
      if (v.dur && v.mixer) {
        const t = v.mixer.time % v.dur;
        if (bar) bar.style.width = (100 * t / v.dur).toFixed(1) + '%';
        if (now) now.textContent = v.mmss(t);
      }
    };
    v.renderer = renderer;
    canvas.style.opacity = '1';
    box.querySelectorAll('.v3d-poster').forEach((el) => { el.style.display = 'none'; });
    v.ready = true;
    tick();
  }
  v3dSeg(btn) {
    btn.parentElement.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('on', b === btn);
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });
  }
  v3dCam(e) {
    const btn = e.currentTarget;
    this.v3dSeg(btn);
    if (this._v) this._v.az = Number(btn.getAttribute('data-az'));
    if (this._v && this._v.ready) this._v.setAz(this._v.az);
  }
  v3dSpeed(e) {
    const btn = e.currentTarget;
    this.v3dSeg(btn);
    if (this._v) this._v.speed = Number(btn.getAttribute('data-sp'));
  }
}""".replace('__NAMES__', repr([e[0] for e in EX4]))


def viewer(size, h):
    cams = ''.join(f'<button type="button" class="{"on" if n == "Front" else ""}" aria-pressed="{"true" if n == "Front" else "false"}" data-az="{az}" onClick="{{{{ cam }}}}">{n}</button>'
                   for n, az in [('Front', 0.6), ('Side', 1.5708), ('Back', 3.1416)])
    sps = ''.join(f'<button type="button" class="{"on" if n == "1×" else ""}" aria-pressed="{"true" if n == "1×" else "false"}" data-sp="{sp}" onClick="{{{{ speed }}}}">{n}</button>'
                  for n, sp in [('0.5×', 0.5), ('1×', 1)])
    pause = '<svg class="v3d-ic-pause" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="display: none"><rect x="6" y="5" width="4.5" height="14" rx="1"></rect><rect x="13.5" y="5" width="4.5" height="14" rx="1"></rect></svg>'
    posters = ''.join(f'<div class="v3d-poster" data-ex="{i}" style="position: absolute; inset: 0; display: {"block" if i == 0 else "none"}">'
                      f'{img(k, f"Studio clay 3D model doing a {n.lower()}", "thumb", "width: 100%; height: 100%; border-radius: 0")}</div>' for i, (n, k, _) in enumerate(EX4))
    return f"""<section class="v3d-card card col" style="overflow: hidden">
<div class="v3d" data-js="{V3D_JS}" data-glbs="{'|'.join(V3D_GLBS)}" style="position: relative; height: {h}px; background: #14171c">
<canvas aria-label="3D model doing a close-grip dumbbell press. Drag to turn it around." style="position: absolute; inset: 0; width: 100%; height: 100%; display: block; opacity: 0"></canvas>
{posters}
<span class="tag plain" style="position: absolute; left: 12px; top: 12px; background: rgba(0,0,0,.6); pointer-events: none">{ic('rotate', 16)}Press play, then drag to rotate</span>
<span class="v3d-say sm b" role="status" style="position: absolute; left: 12px; right: 76px; bottom: 16px; display: none; align-items: center; min-height: 40px; padding: 6px 12px; border-radius: 10px; background: rgba(0,0,0,.7)"></span>
<button type="button" class="v3d-play ib" aria-label="Play the animation" onClick="{{{{ play }}}}" style="position: absolute; right: 12px; bottom: 12px; width: 56px; height: 56px; border-radius: 28px; background: var(--acc,#FF7A1A); color: var(--onacc,#FFFFFF)"><span class="v3d-ic-play" style="display: block; line-height: 0">{ic('play', 24, 1.9, 'currentColor')}</span>{pause}</button></div>
<div class="col g12 pad">
<div class="row g8" aria-label="Animation progress"><span class="v3d-now xs mute" style="width: 30px">0:00</span><div class="grow" style="position: relative; height: 6px; border-radius: 3px; background: #2B2B2B"><div class="v3d-bar hl" style="position: absolute; left: 0; top: 0; bottom: 0; width: 0%; border-radius: 3px"></div></div><span class="v3d-end xs mute" style="width: 30px; text-align: right">0:05</span></div>
<div class="row wrap g8"><div class="grow" style="min-width: 200px"><div class="seg">{cams}</div></div><div style="width: 150px"><div class="seg">{sps}</div></div></div>
<span class="xs mute">Test build: four sample 3D models. Next and Previous switch between them.</span>
</div></section>"""


def muscles(size='phone'):
    def tags(ms):
        return ''.join(f'<span class="tag {"hot" if m else "warm"}"><span class="dot" style="background: currentColor"></span>{n}, {"main" if m else "helping"}</span>' for n, m in ms)
    groups = ''.join(f'<div class="exv row wrap g8" data-ex="{i}" data-d="flex" style="display: {"flex" if i == 0 else "none"}">{tags(ms)}</div>' for i, (_, _, ms) in enumerate(EX4))
    return ('<section class="col g8"><div class="row between g12"><span class="col"><h2 class="d t3">Working muscles</h2><span class="xs mute">Today: Chest and Back</span></span>'
            f'<a href="{href("Exercises", size)}" class="chip" data-step="0" onClick="{{{{ goPick }}}}" aria-label="Change today\'s muscle groups" style="flex: none">Change</a></div>{groups}'
            '<span class="note">Red glows on the model are the main movers. Amber ones help. Change takes you back to pick today\'s muscle groups.</span></section>')


# How-to steps for the four test exercises: (steps, common mistake, safety)
HOWTO = [
    ([('Set up', 'Lie back with a dumbbell in each hand, feet flat. Press the dumbbells together above your chest, palms facing each other.', '0:00'),
      ('Lower', 'Breathe in and bring the dumbbells down to mid-chest, keeping them touching and your elbows close to your sides.', '0:01'),
      ('Press', 'Breathe out and press straight up until your arms are straight, squeezing the dumbbells together the whole way.', '0:02')],
     'letting the dumbbells drift apart, which takes the work off the inner chest.',
     "pick a weight you can set down under control. Don't drop the dumbbells beside the bench."),
    ([('Set up', 'Lie on the floor with knees bent and feet flat. Hold the dumbbells above your chest, palms facing each other, elbows slightly bent.', '0:00'),
      ('Open', 'Breathe in and open your arms out wide in an arc until the backs of your upper arms lightly touch the floor.', '0:01'),
      ('Close', 'Breathe out and bring the dumbbells back together over your chest along the same arc, squeezing your chest.', '0:03')],
     'bending and straightening the elbows, which turns the fly into a press.',
     'the floor stops your arms, so do not bounce off it. Start lighter than you would press.'),
    ([('Set up', 'Stand with feet wide and two dumbbells on the floor between them. Hinge at the hips with a flat back and grip both dumbbells.', '0:00'),
      ('Row one side', 'Breathe out and pull one dumbbell to your hip, elbow close to your side, while you press the other one into the floor.', '0:01'),
      ('Switch', 'Lower it under control, then row the other side. Keep your hips and shoulders square to the floor.', '0:03')],
     'twisting the body to lift the weight instead of pulling with the back.',
     'keep your back flat the whole time. If it rounds, use lighter dumbbells.'),
    ([('Set up', 'Stand over the dumbbells, feet hip-width. Hinge until your chest is close to level with the floor, back flat, arms hanging straight.', '0:00'),
      ('Pull', 'Breathe out and pull both dumbbells hard to the bottom of your ribs, elbows pointing back.', '0:01'),
      ('Reset', 'Lower them all the way to the floor and let them stop fully before the next rep.', '0:02')],
     'standing up as you pull, so the legs and hips do the work instead of the back.',
     'every rep starts from a dead stop on the floor. Do not jerk the weight with a rounded back.')]


def howto_one(i):
    steps, mistake, safety = HOWTO[i]
    rows = ''.join(f'<li class="row top g12"><span class="d hl" style="width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex: none">{k + 1}</span>'
                   f'<span class="col grow g4"><span class="b">{t}</span><span class="sm" style="color: #D6D6D6">{d}</span></span>'
                   f'<button type="button" class="tag plain" style="border: 0; height: 44px">{ic("play", 14, 1.9, "currentColor")}{at}</button></li>' for k, (t, d, at) in enumerate(steps))
    return f"""<details class="exv hw card" data-ex="{i}" data-d="block" style="display: {'block' if i == 0 else 'none'}">
<summary class="row between g12" style="min-height: 60px; padding: 0 16px; cursor: pointer; list-style: none"><span class="col"><span class="d t2">How to do it</span><span class="xs mute">{EX4[i][0]} · {len(steps)} steps · tap to open</span></span>
<span class="hw-ic mute" style="display: flex">{ic('next', 22, 2.4)}</span></summary>
<div class="col g16" style="padding: 4px 16px 16px">
<ol class="col g16" style="list-style: none; margin: 0; padding: 0">{rows}</ol>
<div class="col g8" style="padding: 12px; border-radius: 10px; background: #1C1C1C">
<p class="sm"><span class="b">Common mistake:</span> {mistake}</p>
<p class="sm"><span class="b">Safety:</span> {safety}</p></div>
<span class="note">Tap a step's time to jump the animation there. Sample wording.</span></div></details>"""


def howto():
    return ''.join(howto_one(i) for i in range(len(EX4)))


# Cited references for the four test exercises. Every link was found and opened on 2026-12-01.
# (kind, title, who and where, link)
REF_LEHMAN = ('study', 'The influence of grip width and forearm pronation/supination on upper-body myoelectric activity during the flat bench press', 'Lehman, 2005, Journal of Strength and Conditioning Research', 'https://pubmed.ncbi.nlm.nih.gov/16095407/')
REF_SAETER = ('study', 'A comparison of muscle activity and 1-RM strength of three chest-press exercises with different stability requirements', 'Saeterbakken and others, 2011, Journal of Sports Sciences', 'https://read.qxmd.com/read/21225489/a-comparison-of-muscle-activity-and-1-rm-strength-of-three-chest-press-exercises-with-different-stability-requirements')
REF_SOLSTAD = ('study', 'A Comparison of Muscle Activation between Barbell Bench Press and Dumbbell Flyes in Resistance-Trained Males', 'Solstad and others, 2020, Journal of Sports Science and Medicine', 'https://pubmed.ncbi.nlm.nih.gov/33239937/')
REF_FENWICK = ('study', 'Comparison of different rowing exercises: trunk muscle activation and lumbar spine motion, load, and stiffness', 'Fenwick, Brown and McGill, 2009, Journal of Strength and Conditioning Research', 'https://pubmed.ncbi.nlm.nih.gov/19197209/')
REF_ACE_CHEST = ('site', 'ACE-Sponsored Research: Top 3 Most Effective Chest Exercises', 'American Council on Exercise, 2012', 'https://www.acefitness.org/certifiednewsarticle/2884/ace-sponsored-research-top-3-most-effective-chest-exercises/')
REF_ACE_BACK = ('site', 'ACE-Sponsored Research: What Is the Best Back Exercise?', 'American Council on Exercise, 2018', 'https://www.acefitness.org/continuing-education/certified/april-2018/6959/ace-sponsored-research-what-is-the-best-back-exercise/')
REF_WELSCH = ('study', 'Electromyographic activity of the pectoralis major and anterior deltoid muscles during three upper-body lifts', 'Welsch, Bird and Mayhew, 2005, Journal of Strength and Conditioning Research', 'https://www.bisp-surf.de/Record/PU201204002593')
REF_ACE_FLY = ('site', 'Lying Chest Fly', 'American Council on Exercise, exercise library', 'https://www.acefitness.org/exercise-library-details/8/21/')
REF_HL_FLY = ('site', 'Dumbbell chest fly: how to do it, benefits and safety', 'Healthline', 'https://www.healthline.com/health/exercise-fitness/dumbbell-chest-fly')
REF_ROW15 = ('study', 'The Effect of Performing Bi- and Unilateral Row Exercises on Core Muscle Activation', 'Saeterbakken and others, 2015, International Journal of Sports Medicine', 'https://www.thieme-connect.com/products/ejournals/pdf/10.1055/s-0034-1398646.pdf')
REF_NASM_ROW = ('site', 'Three Awesome Row Exercise Variations', 'National Academy of Sports Medicine, 2015', 'https://blog.nasm.org/three-awesome-row-exercise-variations')
REF_PG_GORILLA = ('site', 'Gorilla rows: how to do them and muscles worked', 'PureGym exercise guide', 'https://puregym.com/exercises/back/rows/gorilla-rows')
WHY = [
    ('Pressing with the hands close together asks more of the triceps, while the chest still works. Dumbbells also make the arms steady the weight, so the stabilizing muscles work harder than with a bar.',
     'These studies used a barbell bench press and a dumbbell chest press, the closest movements studied. None tested this exact exercise.', [REF_LEHMAN, REF_SAETER, REF_ACE_CHEST]),
    ('A fly works the chest and the front of the shoulder through a wide arc, with very little help from the triceps, and it works the biceps more than a press does. A press still works the chest for more of each rep, so a fly is a good addition to a press, not a replacement.',
     'The studies used a dumbbell fly on a bench. The floor version stops the arms sooner, and no study of it was found yet.', [REF_SOLSTAD, REF_WELSCH, REF_ACE_FLY, REF_HL_FLY]),
    ('A gorilla row is a bent-over row done one arm at a time while the other side braces. Rowing one arm at a time changes how the core has to work compared with rowing both arms together, and it trains each side of the back on its own.',
     'No study of the gorilla row itself was found yet. The study compared one-arm and two-arm bent-over rows, the closest movement.', [REF_ROW15, REF_NASM_ROW, REF_PG_GORILLA]),
    ('Bent-over rows work the back from top to bottom at the same time. In one comparison of eight back exercises, the bent-over row was the best single choice. They also load the lower back more than other rows, so a flat back matters.',
     'No study of the Pendlay row itself was found yet. These sources tested the standing bent-over row, the closest movement.', [REF_FENWICK, REF_ACE_BACK])]


def why_one(size, i):
    text, closest, refs = WHY[i]
    def src(r):
        kind, title, who, link = r
        return (f'<a href="{link}" target="_blank" rel="noopener" class="row top g12" style="padding: 10px; border-radius: 10px; border: 1px solid #2B2B2B; background: #1C1C1C">{ic("book" if kind == "study" else "link", 20)}'
                f'<span class="col grow g4"><span class="b">{title}</span><span class="sm mute">{who}</span></span><span class="mute" style="display: flex">{ic("next", 18)}</span></a>')
    st = ''.join(src(r) for r in refs if r[0] == 'study'); si = ''.join(src(r) for r in refs if r[0] == 'site')
    studies = f'<div class="col g8 grow"><span class="lbl">Studies and journals</span>{st}</div>'
    sites = f'<div class="col g8 grow"><span class="lbl">Articles and websites</span>{si}</div>'
    lay = f'<div class="row top g16">{studies}{sites}</div>' if size == 'desktop' else f'{studies}{sites}'
    return f"""<section class="exv card pad col g16" data-ex="{i}" data-d="flex" style="display: {'flex' if i == 0 else 'none'}"><div class="col g4"><h2 class="d t2">Why it works</h2><span class="sm b" style="color: #FFA35C">{EX4[i][0]}</span></div>
<p class="sm" style="color: #D6D6D6; max-width: 60em">{text}</p>
<p class="sm mute" style="max-width: 60em"><span class="b">How close the research is:</span> {closest}</p>
{lay}
<span class="note">Each link opens the source. These are real sources, found and opened on Dec 1, 2026. The summary still needs review by a kinesiologist or physical therapist. Not medical advice.</span></section>"""


def why(size='phone'):
    return ''.join(why_one(size, i) for i in range(len(EX4)))


SETS = [('40 × 10', 40, 10, False), ('45 × 8', 45, 8, False), ('50 × 8', 50, 8, False), ('50 × 6', 50, 6, False), ('50 × 6', 50, 6, False)]


# Sets, reps and weight tailored to each of the four test exercises: (sets rows, open set, note for next time, last note)
EXLOG = [(SETS, 1, 'Go up 5 lb next time.', 'Felt easy at 45. Go up 5 lb next time.'),
         ([('25 × 12', 25, 12, False), ('25 × 12', 25, 12, False), ('25 × 10', 25, 10, False)], 1, '', 'Slow on the way down. Stay at 25.'),
         ([('45 × 10', 45, 10, False), ('45 × 10', 45, 10, False), ('50 × 8', 50, 8, False), ('50 × 8', 50, 8, False)], 1, '', 'Keep your back flat. 50 felt heavy on the last set.'),
         ([('95 × 8', 95, 8, False), ('95 × 8', 95, 8, False), ('95 × 6', 95, 6, False)], 1, '', 'Reset the bar on the floor every rep.')]


def _st_step(label, f, val, n, d):
    return (f'<div class="col g4 grow"><span class="lbl" style="text-align: center">{label}</span><div class="row g6">'
            f'<button type="button" class="ib" data-d="-{d}" onClick="{{{{ setStep }}}}" aria-label="Less {label.lower()} for set {n}" style="width: 48px; height: 48px">{ic("minus", 24, 2.4)}</button>'
            f'<label class="grow" style="min-width: 44px"><span style="position: absolute; left: -9999px">{label} for set {n}</span><input class="st-{f} inp d" inputmode="decimal" defaultValue="{val}" style="text-align: center; font-size: 26px; padding: 0 2px; height: 48px"></label>'
            f'<button type="button" class="ib" data-d="{d}" onClick="{{{{ setStep }}}}" aria-label="More {label.lower()} for set {n}" style="width: 48px; height: 48px">{ic("plus", 24, 2.4)}</button></div></div>')


def sets_one(size, i):
    data, cur, note, _ = EXLOG[i]
    rows = ''
    MAXS = 10  # extra sets are pre-built and hidden, so plus and minus only show and hide them
    full = list(data) + [(None, data[-1][1], data[-1][2], False)] * (MAXS - len(data))
    for k, (last, w, r, done) in enumerate(full):
        n = k + 1; extra = last is None; last = 'new set' if extra else last
        rows += (f'<div class="st{" st-off" if extra else ""}"{' style="display: none"' if extra else ''}>'
                 f'<button type="button" class="st-row row g12" onClick="{{{{ setOpen }}}}" aria-expanded="false" aria-label="Set {n}: change weight and reps" style="width: 100%; min-height: 60px; padding: 6px 10px; border-radius: 12px; border: 1px solid {"#FF7A1A" if n == cur else "#2B2B2B"}; background: #1C1C1C; text-align: left">'
                 f'<span class="d t2" style="width: 24px; text-align: center">{n}</span><span class="col grow"><span class="st-v d t2">{w} lb × {r}</span><span class="xs mute">{"New set, starts like your last set" if extra else "Last time " + last}{" · up next" if n == cur else ""}</span></span>'
                 f'<span class="st-chk chk{" on" if done else ""}" style="width: 36px; height: 36px">{ic("check", 20, 2.6)}</span></button>'
                 f'<div class="st-x col g12" style="display: none; padding: 12px; border-radius: 12px; border: 2px solid #FF7A1A; background: rgba(255,122,26,.1)">'
                 f'<button type="button" class="row between" onClick="{{{{ setOpen }}}}" aria-label="Close set {n}" style="width: 100%; min-height: 44px; text-align: left; color: inherit; background: none; border: 0; padding: 0"><span class="d t2">Set {n}</span><span class="sm mute">{"New set, starts like your last set" if extra else "Last time " + last}</span></button>'
                 f'<div class="row g12">{_st_step("Weight (lb)", "w", w, n, 5)}{_st_step("Reps", "r", r, n, 1)}</div>'
                 f'<button type="button" class="btn pri" onClick="{{{{ setDone }}}}">{ic("check", 22, 2.6)}Set {n} done</button></div></div>')
    if i < len(EX4) - 1:
        nxt = f'<button type="button" class="btn pri" data-step="1" onClick="{{{{ nav }}}}">Next: {EX4[i + 1][0]}{ic("next", 20, 2.4)}</button>'
    else:
        nxt = f'<a href="{href("Stats", size)}" class="btn pri">Finish: see your stats{ic("next", 20, 2.4)}</a>'
    best = max(w for _, w, _, _ in data)
    rec = (f'<div class="st-rec col g6" role="status" style="display: none; padding: 14px; border-radius: 14px; border: 2px solid #FF7A1A; background: rgba(255,122,26,.14)">'
           f'<div class="row g8" style="align-items: center"><span style="display: flex; color: #FF7A1A">{ic("star", 24)}</span><span class="st-rec-h d t2 grow">New record for you!</span>'
           f'<button type="button" class="ib" aria-label="Close" onClick="{{{{ recClose }}}}" style="width: 40px; height: 40px">{ic("close", 20, 2.4)}</button></div>'
           f'<span class="st-rec-s sm"></span>'
           f'<button type="button" class="st-rec-more sm b" aria-expanded="false" onClick="{{{{ recMore }}}}" style="align-self: flex-start; min-height: 40px; padding: 0; border: 0; background: none; color: #FF7A1A; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; font-family: inherit">Plus 1 more record</button>'
           f'<span class="st-rec-list sm mute" style="display: none"></span>'
           f'<span class="xs mute">Sample: in the mockup, tap plus on a set\'s weight past your best, then tap Set done.</span></div>')
    return f"""<section class="exv card pad col g12" data-ex="{i}" data-d="flex" data-best="{best}" style="border-color: #6B3A12; display: {'flex' if i == 0 else 'none'}">
{_sets_head(len(data), True)}
<span class="ex-name sm b" style="color: #FFA35C">{EX4[i][0]}</span>
<span class="st-msg sm b" role="status" style="display: none; padding: 8px 12px; border-radius: 10px; background: rgba(255,122,26,.12); color: #FFA35C"></span>
{rec}
<div class="col g8">{rows}</div>
<span class="note">Tap any set, done or not, to open its minus and plus. Nothing opens until you tap one, and only one is open at a time. Sets, reps and weight are for this exercise.</span>
{nxt}
<a href="{href('Coach', size)}" class="btn sec s">{ic('coach', 20)}Ask the coach about this exercise</a></section>"""


def sets(size):
    return ''.join(sets_one(size, i) for i in range(len(EX4)))


COMM = [('Jordan#0412', 'J', 'Keep the dumbbells touching the whole way down. I feel it much more in my chest when I squeeze them together.', 12, 'Good tip. We added the squeeze to the Press step in the latest update.'),
        ('Alex#3301', 'A', 'Do these on a mat. Letting my arms rest on the floor for a second at the bottom took the strain off my shoulders.', 7, None),
        ('Sam#0088', 'S', 'Press the resting dumbbell hard into the floor while you row the other one. It stops the twist.', 9, 'Agreed. That cue is now in the Row one side step.'),
        ('Taylor#5120', 'T', 'Let the weights stop dead on the floor every rep. If you bounce them it turns into a normal row.', 5, None)]


def comments_one(i):
    who, av, text, likes, reply = COMM[i]
    rp = (f'<div class="col g6" style="margin-left: 16px; padding-left: 14px; border-left: 2px solid #3D3D3D"><div class="row g8"><span class="b">TheBigOso#7777</span><span class="tag hl">App team</span><span class="xs mute">1 day ago</span></div>'
          f'<p class="sm" style="color: #E3E3E3">{reply}</p></div>') if reply else ''
    return f"""<section class="exv cmx col g12" data-ex="{i}" data-d="flex" style="display: {'flex' if i == 0 else 'none'}">{sec('Comments', '<div class="seg" style="width: 220px"><button type="button" class="on" aria-pressed="true">Newest</button><button type="button" aria-pressed="false">Most liked</button></div>')}
<span class="sm b" style="color: #FFA35C">{EX4[i][0]} · <span class="cm-n">1</span> <span class="cm-w">comment</span></span>
<span class="note">Comments are public. Everyone using the app can read them.</span>
<div class="row g8"><label class="grow"><span style="position: absolute; left: -9999px">Add a public comment</span><input class="cm-in inp" placeholder="Add a public comment"></label><button type="button" class="btn pri" style="flex: none" aria-label="Post comment" onClick="{{{{ cmPost }}}}">{ic('send', 20)}</button></div>
<span class="cm-msg sm" role="status" style="display: none; color: #FFA35C"></span>
<div class="cm-list col g12">
<article class="card pad col g8"><div class="row g8"><span class="av" style="width: 36px; height: 36px">{av}</span><span class="b">{who}</span><span class="xs mute">2 days ago</span></div>
<p class="sm" style="color: #E3E3E3">{text}</p>
<div class="row g4"><button type="button" class="chip" aria-pressed="false" data-n="{likes}" onClick="{{{{ cmLike }}}}" style="height: 44px">{ic('thumb', 18)}<span class="cm-k">{likes}</span></button><button type="button" class="chip">Reply</button><button type="button" class="chip">{ic('flag', 18)}Report</button></div>
{rp}</article></div></section>"""


def comments():
    return ''.join(comments_one(i) for i in range(len(EX4)))


def suggest():
    issues = ['Wrong name', 'Wrong movement', 'Wrong muscles', 'Animation glitch', 'Other']
    ch = ''.join(f'<button type="button" class="chip{" on" if i == "Wrong movement" else ""}" aria-pressed="{"true" if i == "Wrong movement" else "false"}">{i}</button>' for i in issues)
    return f"""<section class="card pad col g12"><div class="col g4"><h2 class="d t2">Something wrong with this exercise?</h2>
<span class="sm mute">This goes privately to the app team. We reply in Profile, under My suggestions.</span></div>
<div class="row wrap g8">{ch}</div>
<div class="fld"><label class="lbl" for="sd">What should change?</label><textarea id="sd" class="inp" style="height: 88px; padding: 12px 14px; resize: none" placeholder="For example: the elbows should stay closer to the body"></textarea></div>
<div class="row wrap g8"><button type="button" class="btn quiet s" style="flex: 1 1 210px">{ic('clock', 18)}Mark the moment (0:02)</button><button type="button" class="btn pri s" style="flex: 1 1 170px">Send suggestion</button></div></section>"""


STAT_EX = [(50, 8), (25, 12), (50, 8), (95, 8)]   # today's top set per test exercise: weight, reps
STAT_P = [('1d', 'Today', 0, 0, 1), ('7d', 'Last 7 days', 2, 0, 2), ('30d', 'Last 30 days', 4, 5, 8), ('90d', 'Last 90 days', 6, 10, 24), ('180d', 'Last 180 days', 6, 15, 48),
          ('275d', 'Last 275 days', 9, 20, 72), ('1y', 'Last year', 12, 20, 96), ('2y', 'Last 2 years', 8, 25, 180), ('3y', 'Last 3 years', 6, 25, 270), ('4y', 'Last 4 years', 4, 30, 360), ('5y', 'Last 5 years', 5, 30, 440)]
STAT_L = {'7d': ['Sat', 'Today'], '30d': ['Wk 1', 'Wk 2', 'Wk 3', 'Now'], '90d': ['10 wk', '8 wk', '6 wk', '4 wk', '2 wk', 'Now'], '180d': ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          '275d': ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], '1y': ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
          '2y': ['Q1', 'Q2', 'Q3', 'Q4', 'Q1', 'Q2', 'Q3', 'Q4'], '3y': ['H1 24', 'H2 24', 'H1 25', 'H2 25', 'H1 26', 'H2 26'], '4y': ['2023', '2024', '2025', '2026'], '5y': ['2022', '2023', '2024', '2025', '2026']}


def stat_data(i):
    W, R = STAT_EX[i]
    out = []
    for key, text, n, drop, ses in STAT_P:
        if key == '1d':
            vals = [w for _, w, _, _ in EXLOG[i][0]]; labels = [f'Set {k + 1}' for k in range(len(vals))]
            reps = [r for _, _, r, _ in EXLOG[i][0]]
            cmp_ = f'Today: {len(vals)} sets planned, top set {W} × {R}.'; note = 'Each set today: bars are pounds, the line is reps.'
        else:
            drop = min(drop, 5 * int(W * 0.5 // 5))
            vals = [int(5 * round((W - drop * (n - 1 - k) / (n - 1)) / 5)) for k in range(n)]; labels = STAT_L[key]
            up = W - vals[0]
            cmp_ = (f'Today you are {up} lb above where this range started.' if up else 'Today matches your top set from earlier in this range.')
            reps = [min(15, R + (W - v) // 5) for v in vals]
            note = 'Top set in each part of the range: bars are pounds, the line is reps. The orange bar is today.'
        out.append({'t': text, 'v': vals, 'r': reps, 'l': labels, 'best': f'{W} × {R}', 'orm': f'{round(W * (1 + R / 30))} lb', 'ses': ses, 'cmp': cmp_, 'note': note})
    return out


REP_C = '#2FD1C0'  # the reps line: teal, so it never reads as the orange pounds bars


def stat_bars(d, h=110):
    vals, labels, reps = d['v'], d['l'], d.get('r')
    mx = max(vals); lo = min(vals) * 0.6; n = len(vals); pad = 2 if n > 8 else 4
    if reps:
        h = max(h, 150); rlo, rhi = min(reps), max(reps)
        ry = lambda r: 32 if rhi == rlo else round(48 - (r - rlo) / (rhi - rlo) * 32)  # reps live in a band above the tallest bar
    def col(k, v):
        bh = max(8, round((v - lo) / ((mx - lo) or 1) * ((h - 22) * (0.55 if reps else 1))))
        dot = (f'<span class="col" style="position: absolute; left: 50%; top: {ry(reps[k])}px; transform: translate(-50%, -50%); align-items: center; gap: 1px; z-index: 2">'
               f'<span class="xs b" style="color: {REP_C}; line-height: 1; text-shadow: 0 0 4px #000, 0 0 4px #000">{reps[k]}</span><span style="width: 9px; height: 9px; border-radius: 50%; background: {REP_C}; border: 2px solid #121212"></span></span>') if reps else ''
        return (f'<div class="col grow g4" style="position: relative; align-items: center; justify-content: flex-end; height: 100%; padding: 0 {pad}px; min-width: 0; flex-basis: 0">{dot}<span class="xs b" style="white-space: nowrap">{f"{v / 1000:.1f}k" if v >= 10000 else v}</span>'
                f'<div class="bar{" on" if k == n - 1 else ""}" style="width: 100%; height: {bh}px"></div></div>')
    cols = ''.join(col(k, v) for k, v in enumerate(vals))
    line = ''
    if reps:
        pts = ' '.join(f'{k * 100 + 50},{ry(r) + 7}' for k, r in enumerate(reps))
        line = (f'<svg viewBox="0 0 {n * 100} {h}" preserveAspectRatio="none" aria-hidden="true" style="position: absolute; left: 0; top: 0; width: 100%; height: {h}px; pointer-events: none; z-index: 1">'
                f'<polyline points="{pts}" fill="none" stroke="{REP_C}" stroke-width="2" vector-effect="non-scaling-stroke"></polyline></svg>')
    labs = ''.join(f'<span class="xs mute grow" style="text-align: center; white-space: nowrap; overflow: hidden; padding: 0 {pad}px; min-width: 0; flex-basis: 0">{l}</span>' for l in labels)
    legend = (f'<div class="row wrap g12 xs" style="padding-top: 2px"><span class="row g6"><span style="width: 12px; height: 12px; border-radius: 3px; background: var(--acc,#FF7A1A)"></span>Pounds (bars)</span>'
              f'<span class="row g6"><span style="width: 16px; height: 2px; background: {REP_C}"></span><span style="width: 9px; height: 9px; border-radius: 50%; background: {REP_C}; margin-left: -10px"></span>Reps (line)</span></div>') if reps else ''
    return f'<div class="row" style="position: relative; align-items: flex-end; height: {h}px">{line}{cols}</div><div class="row">{labs}</div>{legend}'


def stat_slider(i0, note='Slide, or tap a range, from 1 day up to 5 years.'):
    n = len(STAT_P) - 1
    ticks = ''.join(f'<span class="sl-tick" style="position: absolute; left: {k / n * 100:.3f}%; top: 14px; width: 2px; height: 16px; margin-left: -1px; background: {"#FFFFFF" if k <= i0 else "#5A5A5A"}"></span>' for k in range(n + 1))
    labels = ''.join(f'<button type="button" class="sl-lab xs" data-i="{k}" onClick="{{{{ statPick }}}}" aria-label="{STAT_P[k][1]}" style="position: absolute; left: {k / n * 100:.3f}%; top: 0; transform: translateX(-50%); width: 30px; height: 32px; padding: 0; background: none; border: 0; white-space: nowrap; font-size: 11px; letter-spacing: -.2px; font-weight: {700 if k == i0 else 400}; color: {"#FF7A1A" if k == i0 else "#A3A3A3"}">{STAT_P[k][0]}</button>' for k in range(n + 1))
    return (f'<div class="col g4"><div class="row between"><span class="lbl">Time range</span><span class="sl-text sm b">{STAT_P[i0][1]}</span></div>'
            f'<div style="padding: 0 18px"><div style="position: relative; height: 44px">'
            f'<div aria-hidden="true" style="position: absolute; left: 0; right: 0; top: 19px; height: 6px; border-radius: 3px; background: #2B2B2B"></div>'
            f'<div aria-hidden="true" class="sl-fill hl" style="position: absolute; left: 0; top: 19px; height: 6px; border-radius: 3px; width: {i0 / n * 100:.3f}%"></div>'
            f'<div aria-hidden="true">{ticks}</div>'
            f'<span aria-hidden="true" class="sl-knob hl" style="position: absolute; left: {i0 / n * 100:.3f}%; top: 6px; width: 32px; height: 32px; margin-left: -16px; border-radius: 50%; border: 3px solid #FFFFFF; box-shadow: 0 4px 12px rgba(0,0,0,.6)"></span>'
            f'<input type="range" class="sl-in" min="0" max="{n}" step="1" defaultValue="{i0}" onInput="{{{{ statSlide }}}}" onChange="{{{{ statSlide }}}}" aria-label="Time range" style="position: absolute; left: -18px; right: -18px; top: 0; width: calc(100% + 36px); height: 44px; margin: 0; opacity: 0; cursor: pointer">'
            f'</div><div style="position: relative; height: 32px">{labels}</div></div>'
            f'<span class="note">{note}</span></div>')


def ex_stats_one(size, i):
    data = stat_data(i); i0 = 3; d = dict(data[i0])
    sets_ = EXLOG[i][0]; done = [(w, r) for _, w, r, dn in sets_ if dn]
    live = {'n': len(done), 'm': len(sets_), 'w': 0, 'r': 0}
    if done:
        live['w'], live['r'] = max(done)
        d['v'] = d['v'][:-1] + [live['w']]; d['r'] = d['r'][:-1] + [live['r']]
        up = live['w'] - d['v'][0]
        d['cmp'] = (f'Today you are {up} lb above where this range started.' if up > 0 else f'Today you are {-up} lb below where this range started, so far.' if up < 0 else 'Today matches where this range started.')
        today = f'Today so far: {live["n"]} of {live["m"]} sets done, top set {live["w"]} × {live["r"]}.'
    else:
        today = f'Today so far: no sets done yet. Check off a set and these stats update.'
    lj = json.dumps(live)
    js = json.dumps(data, ensure_ascii=False).replace('&', '&amp;').replace("'", '&#39;')
    return f"""<section class="exv stx card pad col g16" data-ex="{i}" data-d="flex" data-st='{js}' data-live='{lj}' data-i="{i0}" style="display: {'flex' if i == 0 else 'none'}">{sec('Your stats', f'<a href="{href("Stats", size)}" class="sm b" style="color: #FF7A1A">All your stats</a>', 't2')}
<div class="col g4"><span class="sm b" style="color: #FFA35C">{EX4[i][0]}</span>
<div class="row g8" style="padding: 10px 12px; border-radius: 10px; background: rgba(255,122,26,.12)"><span class="tag hl" style="flex: none">Live</span><span class="col g4"><span class="st-today sm b">{today}</span><span class="st-cmp sm">{d['cmp']}</span></span></div></div>
{stat_slider(i0)}
<div class="grid g12" style="grid-template-columns: repeat(3, minmax(0, 1fr))"><div class="col"><span class="st-best n acc">{d['best']}</span><span class="xs mute">best set</span></div><div class="col"><span class="st-orm n">{d['orm']}</span><span class="xs mute">estimated one-rep max</span></div><div class="col"><span class="st-ses n">{d['ses']}</span><span class="xs mute">sessions in range</span></div></div>
<div class="st-bars col g6">{stat_bars(d)}</div>
<span class="st-note note">{d['note']}</span>
<span class="note">These stats are for this exercise. They update each time you check off a set. Bars are pounds and the teal line is reps; the orange bar is today's top set so far. The same stats show when you finish the workout. Earlier weeks are sample numbers.</span></section>"""


def ex_stats(size):
    return ''.join(ex_stats_one(size, i) for i in range(len(EX4)))


# Two YouTube videos per test exercise, each from a different channel: (video id, title, channel)
YT = [[('zZX5AGyg3VQ', 'How To: Close Grip Dumbbell Press | Save Your Shoulders!', 'HybridFitness'),
       ('hUZ85OKtuDQ', 'How To Do The Close Grip Bench Press With Dumbbells', 'Body Factory Bali')],
      [('Z2plyYaToHQ', 'How To Properly Do Dumbbell Floor Flys (No More Shoulder Pain)', 'Coach Nick Fitness'),
       ('fUWA_KAXKyQ', 'How to Dumbbell Floor Fly', 'Total Body Training')],
      [('sIfC9QsjHys', 'How to Do Gorilla Rows (Kettlebell &amp; Dumbbell) | Proper Form + Common Mistakes', 'Syracuse Fitness Center'),
       ('B1AUuOzWG5U', 'Gorilla Rows', 'The Barbell Physio')],
      [('SePa6ADv1gM', 'DB Pendlay Row', 'Coach Kayne'),
       ('fFdEw3f6WaA', 'Dumbbell Pendlay Row. Strengthen Your Mid Back', 'Chris Borel')]]


YT_THUMB = {'zZX5AGyg3VQ': '45acd5129a656cc64f15b12360692592', 'hUZ85OKtuDQ': '1e267e8e9c110aa52763c0230ec33dde', 'Z2plyYaToHQ': '4697a09c05002251903f86a3e79c5396', 'fUWA_KAXKyQ': '48fcbb7a170b85da1e0db8f49ed45cd0', 'sIfC9QsjHys': '09e0dc2eeb56cbf1a663dc276a086b39', 'B1AUuOzWG5U': '9321dc19ca1e252d65ad87fb15cc4555', 'SePa6ADv1gM': '3443b6fd7f061724b940cc109a1f00fb', 'fFdEw3f6WaA': '1aedc19d621ea3e0981e81660879d3d2'}


def videos_one(size, i):
    two = size == 'desktop'
    (v1, t1, c1), (v2, t2, c2) = YT[i]
    u = 'https://www.youtube.com/watch?v='
    main = (f'<a href="{u}{v1}" target="_blank" rel="noopener" class="col g8 grow" aria-label="Play {t1} by {c1}"><div class="ph" style="aspect-ratio: 16 / 9; border-style: solid; border-color: #2B2B2B; background: #1B1F27; position: relative; overflow: hidden">'
            f'<img src="/_blob/{YT_THUMB[v1]}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover">'
            f'<span class="hl" style="position: relative; width: 68px; height: 68px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 12px rgba(0,0,0,.5)">{ic("play", 30, 1.9, "currentColor")}</span>'
            f'<span class="tag plain" style="position: absolute; left: 10px; bottom: 10px; background: rgba(0,0,0,.75)">Plays here in the app</span></div>'
            f'<span class="col g4"><span class="b" style="font-size: 17px">{t1}</span><span class="sm mute">{c1} on YouTube</span></span></a>')
    small = (f'<a href="{u}{v2}" target="_blank" rel="noopener" class="row g12" aria-label="Play {t2} by {c2}" style="padding: 8px; border-radius: 10px; border: 1px solid #2B2B2B; background: #1C1C1C; text-align: left">'
             f'<span class="ph" style="width: 128px; height: 72px; flex: none; position: relative; overflow: hidden; border-style: solid; border-color: #2B2B2B; background: #262626; color: #FFFFFF">'
             f'<img src="/_blob/{YT_THUMB[v2]}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover">'
             f'<span style="position: relative; width: 32px; height: 32px; border-radius: 50%; background: rgba(0,0,0,.65); display: flex; align-items: center; justify-content: center">{ic("play", 18, 1.9, "currentColor")}</span></span>'
             f'<span class="col grow g4"><span class="b">{t2}</span><span class="sm mute">{c2} on YouTube</span></span></a>')
    more = f'<div class="col g8" style="{"width: 300px; flex: none" if two else ""}">{small}</div>'
    add = (f'<div class="fld"><label class="lbl" for="yt{i}">Add a YouTube link</label><div class="row g8"><input id="yt{i}" class="inp" placeholder="Paste a YouTube link">'
           f'<button type="button" class="btn quiet s" style="flex: none; height: 52px">{ic("plus", 20)}Add</button></div></div>')
    lay = f'<div class="row top g16">{main}{more}</div>' if two else f'{main}{more}'
    return f"""<section class="exv card pad col g16" data-ex="{i}" data-d="flex" style="display: {'flex' if i == 0 else 'none'}"><div class="row between g8"><h2 class="d t2">Watch it done</h2><span class="sm mute">2 videos</span></div>
<span class="sm b" style="color: #FFA35C">{EX4[i][0]}</span>
{lay}
{add}
<span class="note">Two real people doing this exercise, from two different YouTube channels, with their YouTube thumbnails. In the app a tap plays it here. In this mockup a tap opens it on YouTube.</span></section>"""


def videos(size):
    return ''.join(videos_one(size, i) for i in range(len(EX4)))


def last_note():
    return ''.join(f'<div class="exv row g12" data-ex="{i}" data-d="flex" style="padding: 12px 14px; border-radius: 12px; background: #1C1C1C; display: {"flex" if i == 0 else "none"}">{ic("save", 20)}'
                   f'<span class="sm"><span class="b">Your last note:</span> {e[3]}</span></div>' for i, e in enumerate(EXLOG))


def workout_strip(size):
    dots = ''.join(f'<span class="ws-dot" style="width: {22 if k == 0 else 10}px; height: 10px; border-radius: 5px; background: {"#FF7A1A" if k == 0 else "#4A4A4A"}"></span>' for k in range(4))
    info = (f'<div class="row g12 grow" style="min-width: 0"><span class="ws-n b" role="status" style="white-space: nowrap">Exercise 1 of 4</span>'
            f'<span class="row g4" aria-hidden="true">{dots}</span></div>')
    btns = (f'<div class="row g8"><button type="button" class="btn quiet s" data-step="-1" onClick="{{{{ nav }}}}" aria-label="Previous exercise">{ic("back", 18)}Previous</button>'
            f'<button type="button" class="btn quiet s" data-step="1" onClick="{{{{ nav }}}}" aria-label="Next exercise">Next{ic("next", 18)}</button>'
            f'<a href="{href("Stats", size)}" class="btn sec s">Finish</a></div>')
    if size == 'phone':
        return f'<section aria-label="Your workout" class="ws card col g12" style="padding: 12px">{info}{btns}<span class="xs mute">Previous and Next go round in a circle. Finish opens your workout summary and stats.</span></section>'
    return f'<section aria-label="Your workout" class="ws card row wrap g16" style="padding: 10px 12px 10px 16px">{info}{btns}</section>'


def todays(size):
    items = [('cgpress', 'Close-grip dumbbell press', 'Now'), ('floorfly', 'Dumbbell floor fly', 'Next'), ('gorillarow', 'Dumbbell gorilla row', ''), ('pendlayrow', 'Pendlay row', '')]
    cards = ''.join(
        f'<button type="button" class="td col" data-ex="{i}" data-go="{i}" onClick="{{{{ nav }}}}" aria-label="Switch to {n}" style="text-align: left; padding: 0; color: inherit; font: inherit; cursor: pointer; width: 132px; flex: none; border-radius: 12px; overflow: hidden; background: #121212; border: 1.5px solid {"#FF7A1A" if i == 0 else "rgba(255,122,26,.45)"}">'
        f'<span style="position: relative; display: block">{img(k, "", "thumb", "width: 100%; aspect-ratio: 4 / 3; border-radius: 0; display: block")}'
        f'<span class="td-now tag hl" style="position: absolute; left: 6px; top: 6px; height: 22px; font-size: 12px; display: {"inline-flex" if i == 0 else "none"}">Now</span></span>'
        f'<span class="sm b" style="padding: 8px 10px 10px; line-height: 1.25">{n}</span></button>' for i, (k, n, s) in enumerate(items))
    cards += (f'<a href="{href("Group", size)}" data-step="1" onClick="{{{{ goPick }}}}" class="col g6" style="width: 132px; flex: none; align-self: stretch; min-height: 150px; align-items: center; justify-content: center; text-align: center; border-radius: 12px; border: 1.5px dashed #6A6A6A; color: #FFFFFF; padding: 10px">'
              f'<span style="font-size: 28px; line-height: 1">+</span><span class="sm b">Add more exercises</span></a>')
    head = (f'<div class="row between g8" style="height: 32px; padding: 0 6px 0 12px; background: rgba(255,122,26,.16); color: #FFA35C; font-size: 13px; font-weight: 600">'
            f'<span class="row g6">{ic("check", 14, 2.8)}Picked for today: 4 exercises</span><a href="{href("Group", size)}" style="color: #D6D6D6; padding: 0 6px">Edit</a></div>')
    return (f'<section aria-label="Picked for today" style="border-radius: 12px; overflow: hidden; border: 1.5px solid var(--acc,#FF7A1A); background: #0B0B0B">{head}'
            f'<div class="row g8 top" style="overflow-x: auto; padding: 10px">{cards}</div>'
            '<span class="note" style="display: block; padding: 0 12px 10px">Tap an exercise to switch to it. Add more or change muscle groups any time. What you already picked for today stays.</span></section>')


ALT = [
    (('floorpress', 'Dumbbell floor press', 'The floor stops your elbows, so the range is shorter'), ('declinepushup', 'Decline push-up', 'Feet raised, more load on chest and triceps'),
     [('singlefly', 'Single-arm dumbbell fly', 'Chest, same dumbbells'), ('inclinehammer', 'Incline dumbbell hammer press', 'Same muscles, incline bench'), ('cgpushup', 'Close-grip push-up', 'Same muscles, no equipment'), ('ohp', 'Standing dumbbell overhead press', 'Triceps and shoulders, same dumbbells')]),
    (('singlefly', 'Single-arm dumbbell fly', 'One side at a time, with a lighter dumbbell'), ('plyopushup', 'Plyo push-up', 'Explosive, with your body weight on the chest'),
     [('floorpress', 'Dumbbell floor press', 'Chest, same dumbbells, on the floor'), ('inclinehammer', 'Incline dumbbell hammer press', 'Chest, incline bench'), ('declinepushup', 'Decline push-up', 'Chest, no equipment'), ('cgpushup', 'Close-grip push-up', 'Chest and triceps, no equipment')]),
    (('pendlayrow', 'Pendlay row', 'Both arms pull together, so there is no twist to resist'), ('stifflegdl', 'Stiff-leg deadlift', 'Same hinge, heavier load on the back'),
     [('seatedcurl', 'Seated dumbbell curl', 'Biceps, same dumbbells'), ('lyingtwist', 'Lying twist', 'Core that resists twisting'), ('plankjack', 'Plank jack', 'Core, no equipment')]),
    (('gorillarow', 'Dumbbell gorilla row', 'One arm at a time, with lighter dumbbells'), ('stifflegdl', 'Stiff-leg deadlift', 'Same hinge, heavier load on the back'),
     [('seatedcurl', 'Seated dumbbell curl', 'Biceps, same dumbbells'), ('lyingtwist', 'Lying twist', 'Core that resists twisting'), ('plankjack', 'Plank jack', 'Core, no equipment')])]


def _alt(size, key, name, sub, tag='', wide=False):
    ck = f'<span class="alt-ck tag hl" style="flex: none">{ic("check", 14, 2.8)}Selected</span>'
    go = f'<span class="alt-go mute" style="display: flex; flex: none">{ic("plus", 20)}</span>'
    if wide:
        return (f'<button type="button" class="alt card col" data-n="{name}" aria-pressed="false" onClick="{{{{ altPick }}}}" style="overflow: hidden; text-align: left; padding: 0; color: inherit; font: inherit; cursor: pointer">'
                f'{img(key, "", "thumb", "width: 100%; aspect-ratio: 16 / 10; border-radius: 0")}<span class="col g4" style="padding: 12px 14px 14px">{tag}<span class="b">{name}</span><span class="sm mute">{sub}</span>{ck}</span></button>')
    return (f'<button type="button" class="alt lrow" data-n="{name}" aria-pressed="false" onClick="{{{{ altPick }}}}" style="width: 100%; height: auto; min-height: 73px; padding-top: 8px; padding-bottom: 8px; text-align: left; color: inherit; font: inherit; cursor: pointer">'
            f'{img(key, "", "thumb", "width: 76px; height: 57px; flex: none")}<span class="col g4 grow" style="min-width: 0; align-items: flex-start">{tag}<span class="b">{name}</span><span class="sm mute">{sub}</span>{ck}</span>{go}</button>')


def similar_one(size, i):
    easier, harder, sim = ALT[i]
    def tag(lab, d):
        return (f'<span class="tag plain" style="align-self: flex-start"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" '
                f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{d}"></path></svg>{lab}</span>')
    wide = size != 'phone'
    lad = _alt(size, *easier, tag('Easier', 'M6 9.5l6 6 6-6'), wide) + _alt(size, *harder, tag('Harder', 'M6 14.5l6-6 6 6'), wide)
    sm = ''.join(_alt(size, k, n, w, '', wide) for k, n, w in sim)
    if wide:
        lad = f'<div class="grid g16" style="grid-template-columns: repeat(4, minmax(0, 1fr))">{lad}</div>'
        sm = f'<div class="grid g16" style="grid-template-columns: repeat(4, minmax(0, 1fr))">{sm}</div>'
    else:
        lad = f'<div class="col g8">{lad}</div>'; sm = f'<div class="col g8">{sm}</div>'
    bar = (f'<div class="alt-bar col g8" style="display: none; padding: 12px; border-radius: 12px; border: 2px solid #FF7A1A; background: rgba(255,122,26,.1)">'
           f'<span class="b"><span class="alt-name"></span> selected</span>'
           f'<div class="row wrap g8"><button type="button" class="btn pri s" data-a="swap" onClick="{{{{ altDo }}}}">Swap it in for this exercise</button>'
           f'<button type="button" class="btn sec s" data-a="add" onClick="{{{{ altDo }}}}">Add it to today\'s workout</button></div>'
           f'<span class="alt-msg sm" role="status" style="color: #FFA35C"></span></div>')
    more = f'<a href="{href("Group", size)}" class="sm b" style="color: #FF7A1A">All exercises</a>'
    return (f'<div class="exv altx col g20" data-ex="{i}" data-d="flex" style="display: {"flex" if i == 0 else "none"}">'
            f'<section class="col g12">{sec("Easier and harder versions")}<span class="sm b" style="color: #FFA35C">{EX4[i][0]}</span>{lad}'
            '<span class="note">Too heavy, or something feels off? Step down. Feels easy? Step up. Tap one to select it.</span></section>'
            f'<section class="col g12">{sec("Similar exercises", more)}{sm}<span class="note">Suggestions that work the same muscles or use the same equipment. Tap one to select it. Sample suggestions.</span></section>{bar}</div>')


def similar(size):
    return ''.join(similar_one(size, i) for i in range(len(EX4)))


def jump_chips():
    items = [('howto', 'How to'), ('log', 'Log sets'), ('why', 'Why it works'), ('stats', 'Your stats'), ('similar', 'Easier, harder, similar'), ('videos', 'Videos'), ('comments', 'Comments')]
    return '<nav class="jump" aria-label="Jump to a part of this page">' + ''.join(f'<a href="#{i}" class="chip{" on" if i == "log" else ""}">{l}</a>' for i, l in items) + '</nav>'


def _id(i, h):
    return f'<div id="{i}" style="scroll-margin-top: 64px">{h}</div>'


def player(size):
    title = 'Close-grip dumbbell press'
    S = {'log': _id('log', sets(size)), 'howto': _id('howto', howto()), 'videos': _id('videos', videos(size)), 'why': _id('why', why(size)),
         'comments': _id('comments', comments()), 'stats': _id('stats', ex_stats(size)), 'similar': _id('similar', similar(size))}
    if size == 'phone':
        hd = (f'<header class="row g12" style="padding: 12px 16px 0">{backchip(size, "Group")}'
              f'<h1 class="d t2 grow">{title}</h1>{star(True, title)}</header>')
        body = hd + (f'<div class="col g20" style="padding: 0 16px">{workout_strip(size)}{jump_chips()}{viewer(size, 280)}{muscles(size)}{todays(size)}{S["howto"]}{S["log"]}{S["why"]}{S["stats"]}{S["similar"]}'
                     f'{S["videos"]}{ad_banner(size)}{suggest()}{S["comments"]}</div>')
        body += (f'<div class="finbar" style="position: sticky; bottom: 96px; z-index: 6; margin: 0 12px; padding: 8px; border-radius: 18px; background: rgba(20,20,20,.96); border: 1.5px solid var(--acc,#FF7A1A); box-shadow: 0 12px 32px rgba(0,0,0,.8)">'
                 f'<a href="{href("Stats", size)}" class="btn pri" style="height: 60px; font-size: 20px">{ic("check", 24, 2.8)}Finish workout</a></div>')
        return page(size, 'Player', 'Exercise', body, 'Group', resume=False, script=PSCRIPT)
    bar = topbar(size, title, back='Group', right=star(True, title)) + workout_strip(size) + jump_chips()
    rw = 380 if size == 'tablet' else 420
    gap = 'g24' if size == 'tablet' else 'g32'
    body = bar + (f'<div class="row top {gap}"><div class="col g20 grow">{viewer(size, 380 if size == "tablet" else 470)}{muscles(size)}{S["why"]}{S["videos"]}{ad_banner(size)}</div>'
                  f'<div class="col g20" style="width: {rw}px; flex: none">{todays(size)}{S["howto"]}{S["log"]}{S["stats"]}</div></div>'
                  f'{S["similar"]}<div class="row top {gap}"><div class="grow">{S["comments"]}</div><div style="width: {rw}px; flex: none">{suggest()}</div></div>')
    body += (f'<div class="finbar" style="position: sticky; bottom: 16px; z-index: 6; align-self: flex-end; width: 360px; padding: 8px; border-radius: 18px; background: rgba(20,20,20,.96); border: 1.5px solid var(--acc,#FF7A1A); box-shadow: 0 12px 32px rgba(0,0,0,.8)">'
             f'<a href="{href("Stats", size)}" class="btn pri" style="height: 60px; font-size: 20px">{ic("check", 24, 2.8)}Finish workout</a></div>')
    return page(size, 'Player', f'Exercise ({size})', body, 'Group', resume=False, script=PSCRIPT)


def summary(size):
    k = ''.join(f'<div class="card pad grow">{x}</div>' for x in [kpi('42 min', 'time'), kpi('14', 'sets done'), kpi('9,840 lb', 'weight moved', True), kpi('2', 'new personal records')])
    kp = f'<div class="grid g12" style="grid-template-columns: repeat({2 if size == "phone" else 4}, minmax(0, 1fr))">{k}</div>'
    rows = ''.join(f'<div class="lrow">{img(key, "", "thumb", "width: 76px; height: 57px; flex: none")}<span class="col grow"><span class="b">{n}</span><span class="sm mute">{st}</span></span>{rec}</div>'
                   for key, n, st, rec in [('cgpress', 'Close-grip dumbbell press', '5 sets, best 50 lb × 8', '<span class="tag hl">Record</span>'), ('floorfly', 'Dumbbell floor fly', '3 sets, best 25 lb × 12', '<span class="tag hl">Record</span>'),
                                           ('gorillarow', 'Dumbbell gorilla row', '4 sets, best 45 lb × 10', ''), ('pendlayrow', 'Pendlay row', '2 of 3 sets, best 95 lb × 8', '<span class="tag plain">1 set left</span>')])
    did = f'<section class="col g12">{sec("What you did", "<span class=\'sm mute\'>4 exercises</span>")}<div class="col g8">{rows}</div></section>'
    extra = (f'<section class="card pad col g12"><div class="fld"><label class="lbl" for="wn">Note about this workout</label><input id="wn" class="inp" placeholder="How did it feel?"></div>'
             f'<div class="row g12" style="min-height: 56px"><span class="col grow"><span class="b">Share to friends\' activity</span><span class="sm mute">Off unless you turn it on</span></span><button type="button" role="switch" aria-checked="false" aria-label="Share this workout to friends\' activity" class="sw"></button></div></section>')
    cont = f'<a href="{href("Player", size)}" class="btn sec" aria-label="Back to the workout to keep going">{ic("back", 20)}Back to the workout</a>'
    btns = (f'<div class="col g8">{cont}<div class="row g8"><a href="{href("Workout", size)}" class="btn sec s grow">{ic("save", 20)}Save as a workout</a>'
            f'<a href="{href("Stats", size)}" class="btn sec s grow">{ic("chart", 20)}See all your stats</a></div></div>')
    head = '<p class="mute">Nice work. Everything is saved. Not finished? Go back to the workout and keep going. Nothing is lost.</p>'
    if size == 'phone':
        body = (f'<header class="col g12" style="padding: 12px 16px 0; align-items: flex-start"><a href="{href("Player", size)}" class="chip" aria-label="Back to the workout" style="padding: 0 14px 0 8px; gap: 2px">{ic("back", 20)}Back to workout</a><h1 class="d t1">Workout done</h1></header>'
                f'<div class="col g20" style="padding: 0 16px">{head}{kp}{did}{extra}{btns}{SAMPLE}</div>')
        body += (f'<div class="finbar" style="position: sticky; bottom: 96px; margin: 0 12px; z-index: 6; padding: 8px; border-radius: 18px; background: rgba(20,20,20,.96); border: 1.5px solid var(--acc,#FF7A1A); box-shadow: 0 12px 32px rgba(0,0,0,.8)">'
                 f'<a href="{href("Board", size)}" class="btn pri" style="height: 60px; font-size: 20px">Done: see how you compare{ic("next", 22, 2.6)}</a>'
                 f'<span class="xs mute" style="display: block; text-align: center; padding-top: 4px">Opens the Leaderboard</span></div>')
        return page(size, 'Summary', 'Workout done', body, 'Workout', resume=False)
    body = topbar(size, 'Workout done', back='Player') + head + kp + f'<div class="row top g24"><div class="grow">{did}</div><div class="col g16" style="width: {360 if size == "tablet" else 420}px; flex: none">{extra}{btns}{SAMPLE}</div></div>'
    body += (f'<div class="finbar" style="position: sticky; bottom: 16px; align-self: flex-end; width: 380px; margin-top: auto; z-index: 6; padding: 8px; border-radius: 18px; background: rgba(20,20,20,.96); border: 1.5px solid var(--acc,#FF7A1A); box-shadow: 0 12px 32px rgba(0,0,0,.8)">'
                 f'<a href="{href("Board", size)}" class="btn pri" style="height: 60px; font-size: 20px">Done: see how you compare{ic("next", 22, 2.6)}</a>'
                 f'<span class="xs mute" style="display: block; text-align: center; padding-top: 4px">Opens the Leaderboard</span></div>')
    return page(size, 'Summary', f'Workout done ({size})', body, 'Workout', resume=False)


# ------------------------------------------------------------------ Workout tab
GOALS = [('Strength', 'Heavy weight, about 3 to 6 reps, longer rests'), ('Endurance', 'Lighter weight, 15 or more reps, short rests'),
         ('HIIT', 'High-intensity interval training: timed work and rest'), ('One-rep max', 'Work up to a heavy single on the main lifts'),
         ('Muscle size', 'Moderate weight, about 8 to 12 reps')]
PLAN = [('cgpress', 'Close-grip dumbbell press', '4 × 8 to 10', 'Last: 50 lb × 8'), ('ohp', 'Standing dumbbell overhead press', '4 × 10', 'Last: 35 lb × 10'),
        ('floorfly', 'Dumbbell floor fly', '3 × 12', 'Last: 25 lb × 12'), ('frenchpress', 'Dumbbell French press', '3 × 12', 'Last: 30 lb × 11')]


def focus_switch(size):
    ch = ''.join(f'<button type="button" role="radio" class="chip{" on" if g == "Muscle size" else ""}" aria-checked="{"true" if g == "Muscle size" else "false"}">{g}</button>' for g, _ in GOALS)
    return f"""<section class="card pad col g12" style="border-color: #6B3A12">
{sec("This week's focus", f'<a href="{href("Routine", size)}" class="sm b" style="color: #FF7A1A">Workout settings</a>', 't2')}
<div role="radiogroup" aria-label="This week's focus" class="row wrap g8">{ch}</div>
<div class="col g4"><span class="sm"><span class="b">Style:</span> push-pull-legs</span><span class="sm mute">Muscle size means 8 to 12 reps with 60 to 90 seconds of rest.</span></div>
<span class="note">Changing the focus updates today's plan and rep targets right away.</span></section>"""


def plan(size):
    rows = ''.join(f'<a href="{href("Player", size)}" class="lrow"><span class="d t2 mute" style="width: 24px; text-align: center">{i + 1}</span>{img(k, "", "thumb", "width: 76px; height: 57px; flex: none")}'
                   f'<span class="col grow"><span class="b">{n}</span><span class="sm mute">{l}</span></span><span class="d t3" style="white-space: nowrap">{s}</span></a>' for i, (k, n, s, l) in enumerate(PLAN))
    return f"""<section class="col g12">{sec('Today is push day', '<span class="sm mute">Chest, shoulders, triceps</span>')}
<div class="col g8">{rows}</div>
<a href="{href('Player', size)}" class="btn pri">{ic('play', 20, 1.9, 'currentColor')}Start workout</a>
<span class="note">Sample plan for the mockup.</span></section>"""


def week(size, vertical=False):
    days = [('Mon', 'Push', 'done'), ('Tue', 'Pull', 'done'), ('Wed', 'Legs', 'done'), ('Thu', 'Push', 'today'), ('Fri', 'Pull', ''), ('Sat', 'Legs', ''), ('Sun', 'Rest', '')]
    cells = ''
    for d, t, s in days:
        if s == 'today':
            cells += f'<div class="col g4 grow hl" style="align-items: center; padding: 10px 4px; border-radius: 10px"><span class="xs b">{d}</span><span class="d t3">{t}</span><span class="xs b">Today</span></div>'
        else:
            mark = f'<span style="display: flex; color: #FF7A1A">{ic("check", 16, 2.6)}</span>' if s == 'done' else '<span style="height: 16px"></span>'
            cells += f'<div class="col g4 grow" style="align-items: center; padding: 10px 4px; border-radius: 10px; background: #1C1C1C"><span class="xs mute b">{d}</span><span class="d t3">{t}</span>{mark}</div>'
    return f'<section class="col g12">{sec("This week", "<span class=\'sm mute\'>3 of 6 done</span>", "t2")}<div class="row g6" style="align-items: stretch">{cells}</div></section>'


def saved(size):
    items = [('Push day A', '4 exercises, used 6 times'), ('Hotel room, no equipment', '5 exercises, used twice'), ('Jordan\'s pyramid chest day', 'Shared by Jordan#0412')]
    rows = ''.join(f'<a href="{href("Player", size)}" class="lrow"><span class="ib" style="background: #1C1C1C">{ic("save", 20)}</span><span class="col grow"><span class="b">{n}</span><span class="sm mute">{s}</span></span><span class="mute" style="display: flex">{ic("next", 20)}</span></a>' for n, s in items)
    return f'<section class="col g12">{sec("Saved workouts", "", "t2")}<div class="col g8">{rows}</div></section>'


def pick_today(size):
    return (f'<a href="{href("Exercises", size)}" class="btn pri" aria-label="Pick today\'s exercises">{ic("list", 22)}Pick today\'s exercises</a>')


def workout(size):
    if size == 'phone':
        body = topbar(size, 'Workout') + f'<div class="col g24" style="padding: 0 16px">{pick_today(size)}{focus_switch(size)}{week(size)}{plan(size)}{saved(size)}</div>'
        return page(size, 'Workout', 'Workout', body, 'Workout')
    rw = 360 if size == 'tablet' else 400
    body = topbar(size, 'Workout') + (f'<div class="row top g32"><div class="col g24 grow">{pick_today(size)}{week(size)}{plan(size)}</div>'
                                      f'<div class="col g24" style="width: {rw}px; flex: none">{focus_switch(size)}{saved(size)}</div></div>')
    return page(size, 'Workout', f'Workout ({size})', body, 'Workout')


# ------------------------------------------------------------------ Workout settings
STYLES = ['Straight sets', 'Pyramid 10-8-6-4-2', 'Reverse pyramid', '5x5', 'Drop sets', 'Supersets']
STYLE_NUM = [('Straight sets', '4 sets of 10, the same reps on every set. This is where you start.'),
             ('Pyramid 10-8-6-4-2', '5 sets: 10, 8, 6, 4, then 2 reps.'),
             ('Reverse pyramid', '5 sets: 2, 4, 6, 8, then 10 reps.'),
             ('5x5', '5 sets of 5.'),
             ('Drop sets', '3 sets of 10. The last set is the drop set: lower the weight and keep going. You can make more sets drop sets.'),
             ('Supersets', '3 sets of 10. Exercises are paired two by two in the order you picked them, with no rest inside a pair.')]


def goal_opts():
    out = '<div role="radiogroup" aria-label="What are you looking for?" class="col g8">'
    for g, d in GOALS:
        on = g == 'Muscle size'
        out += (f'<button type="button" role="radio" aria-checked="{"true" if on else "false"}" class="row g12" style="min-height: 64px; padding: 10px 14px; border-radius: 12px; text-align: left; '
                f'background: {"rgba(255,122,26,.12)" if on else "#121212"}; border: {"2px solid #FF7A1A" if on else "1px solid #2B2B2B"}">'
                f'<span style="width: 22px; height: 22px; border-radius: 50%; border: 2px solid {"#FF7A1A" if on else "#5A5A5A"}; display: flex; align-items: center; justify-content: center; flex: none">'
                f'{"<span style=\'width: 10px; height: 10px; border-radius: 50%; background: #FF7A1A\'></span>" if on else ""}</span>'
                f'<span class="col grow"><span class="b" style="font-size: 17px">{g}</span><span class="sm mute">{d}</span></span></button>')
    return out + '</div>'


def style_opts(cols):
    ch = ''.join(f'<button type="button" role="radio" aria-checked="{"true" if s == "Straight sets" else "false"}" class="chip{" on" if s == "Straight sets" else ""}" style="justify-content: center; border-radius: 10px; height: 48px">{s}</button>' for s in STYLES)
    nums = ''.join(f'<li class="sm mute" style="padding: 4px 0"><span class="b" style="color: #FFFFFF">{n}:</span> {t}</li>' for n, t in STYLE_NUM)
    return (f'<div role="radiogroup" aria-label="Style" class="grid g8" style="grid-template-columns: repeat({cols}, minmax(0, 1fr))">{ch}</div>'
            f'<ul style="list-style: none; margin: 0; padding: 0">{nums}</ul>'
            '<p class="sm mute">Your style sets your standard sets and reps. You can still change any exercise.</p>')


def effect():
    return f"""<section class="card pad col g12"><h2 class="d t2">What this changes</h2>
<span class="sm mute">With muscle size and straight sets, every exercise you pick starts like this:</span>
<div class="row g12">{kpi('4', 'sets')}{kpi('10', 'reps per set')}</div>
<div class="row g12">{kpi('60 to 90 s', 'rest between sets')}</div><span class="note">The app does not plan your days. You pick the muscle groups each time.</span></section>"""


def routine(size):
    intro = '<p class="mute" style="max-width: 44em">Change these anytime. Your goal shows on Home, with a Change link that opens this screen.</p>'
    q1 = f'<section class="col g12"><h2 class="d t2">What are you looking for?</h2>{goal_opts()}</section>'
    save = f'<div class="col g8"><a href="{href("Home", size)}" class="btn pri">Save</a><span class="sm mute" style="text-align: center">Saved when you tap Save or leave this screen.</span></div>'
    if size == 'phone':
        body = (topbar(size, 'Workout settings', back='Profile') + f'<div class="col g24" style="padding: 0 16px">{intro}{q1}'
                f'<section class="col g12"><h2 class="d t2">Style</h2>{style_opts(2)}</section>{save}</div>')
        return page(size, 'Routine', 'Workout settings', body, 'Workout')
    q2 = f'<section class="col g12"><h2 class="d t2">Style</h2>{style_opts(2)}</section>'
    if size == 'tablet':
        body = topbar(size, 'Workout settings', back='Profile') + intro + f'<div class="row top g32"><div class="col g24 grow">{q1}</div><div class="col g24 grow">{q2}{effect()}{save}</div></div>'
    else:
        body = (topbar(size, 'Workout settings', back='Profile') + intro +
                f'<div class="row top g32"><div class="col g24 grow">{q1}</div><div class="col g24 grow">{q2}{save}</div><div style="width: 340px; flex: none">{effect()}</div></div>')
    return page(size, 'Routine', f'Workout settings ({size})', body, 'Workout', sub='Workout settings')


# ------------------------------------------------------------------ Stats
def stats_filters():
    ex = ''.join(f'<button type="button" class="chip{" on" if i == 0 else ""}" aria-pressed="{"true" if i == 0 else "false"}">{n}</button>' for i, n in enumerate(['Close-grip press', 'Gorilla row', 'Floor fly', 'All exercises']))
    seg = '<div class="seg">' + ''.join(f'<button type="button" class="{"on" if p == "Month" else ""}" aria-pressed="{"true" if p == "Month" else "false"}">{p}</button>' for p in ['Week', 'Month', 'Quarter', 'Year']) + '</div>'
    return ex, seg


def stats_kpis(cols):
    return (f'<div class="grid g12" style="grid-template-columns: repeat({cols}, minmax(0, 1fr))">'
            + ''.join(f'<div class="card pad">{k}</div>' for k in [kpi('50 lb', 'top weight this month', True), kpi('11', 'sessions this month'), kpi('+10 lb', 'change this month'),
                                                                 kpi('21,880 lb', 'weight moved, last 90 days'), kpi('0.3×', 'top set ÷ body weight'), kpi('62 lb', 'estimated one-rep max')][:cols * 2 if cols < 6 else 6]) + '</div>')


def progress_chart():
    return f"""<section class="card pad col g12"><h2 class="d t2">Close-grip press: top weight by week</h2>
<div class="col g6">{bars([40, 45, 45, 50], ['Week 1', 'Week 2', 'Week 3', 'Week 4'], 170, lo=25)}</div><span class="note">Pounds per dumbbell. Sample numbers for the mockup.</span></section>"""


def session_chart():
    now = [40, 45, 50, 50, 50]
    last = [40, 45, 45, 50, 45]
    cols = ''
    for i in range(5):
        cols += (f'<div class="col grow g6" style="align-items: center; justify-content: flex-end; height: 100%"><div class="row g4" style="align-items: flex-end; width: 100%; justify-content: center">'
                 f'<div class="bar" style="width: 42%; height: {(last[i] - 25) * 5}px"></div><div class="bar on" style="width: 42%; height: {(now[i] - 25) * 5}px"></div></div>'
                 f'<span class="xs mute">Set {i + 1}</span></div>')
    return f"""<section class="card pad col g12"><h2 class="d t2">This session against the last one</h2>
<div class="row g16 sm"><span class="row g6"><span class="dot hl"></span>Today</span><span class="row g6"><span class="dot" style="background: #4A4A4A"></span>Last session</span></div>
<div class="row g8" style="align-items: flex-end; height: 160px">{cols}</div></section>"""


def sets_table():
    data = [(1, 40, 10, 'same'), (2, 45, 8, 'same'), (3, 50, 8, '+5 lb'), (4, 50, 6, 'same'), (5, 50, 6, '+5 lb')]
    rows = ''.join(f'<tr><td class="d t3">{n}</td><td class="num">{w} lb</td><td class="num">{r}</td><td class="num{" acc b" if d != "same" else " mute"}">{d}</td></tr>' for n, w, r, d in data)
    return (f'<section class="card pad col g8"><h2 class="d t2">Sets today</h2><table class="tbl"><thead><tr><th scope="col">Set</th><th scope="col" class="num">Weight</th>'
            f'<th scope="col" class="num">Reps</th><th scope="col" class="num">Against last time</th></tr></thead><tbody>{rows}</tbody></table></section>')


def left_off(size):
    return f"""<section class="card pad col g12" style="border-color: #6B3A12"><h2 class="d t2">Where you left off</h2>
<p class="sm" style="color: #E3E3E3">Set 3 of 5 at 50 lb. Next in your routine: Standing dumbbell overhead press.</p>
<a href="{href('Player', size)}" class="btn pri">Pick up where you left off</a></section>"""


def score():
    return f"""<section class="card pad col g12"><h2 class="d t2">Overall weight score</h2>{period_slider()}
<div class="row g24">{kpi('21,880 lb', 'weight moved (weight × reps × sets)', True)}{kpi('1.6×', 'best lift ÷ body weight')}</div>
<span class="note">The same two numbers rank you on the leaderboards, if you join them.</span></section>"""


SV_SES = [1, 3, 12, 36, 72, 110, 146, 290, 430, 570, 700]          # workouts in each range (sample)
SV_KEYS = ['t', 'e0', 'e1', 'e2', 'e3']


def _fmt(n):
    return f'{int(n):,}'


def sv_data(k):
    """Numbers for the Stats page, per time range, for the total workout (k = 't') or one exercise (k = 'e0'..'e3')."""
    vol = [sum(w * r for _, w, r, _ in EXLOG[i][0]) for i in range(len(EX4))]
    nsets = [len(EXLOG[i][0]) for i in range(len(EX4))]
    out = []
    for j, (key, text, n, drop, ses_ex) in enumerate(STAT_P):
        ses = SV_SES[j]
        if k == 't':
            V = sum(vol)
            if key == '1d':
                v = vol; l = ['Press', 'Fly', 'Gorilla', 'Pendlay']; title = 'Weight moved today, by exercise'; note = 'Pounds moved in each exercise today (weight × reps × sets).'
                moved = V
            else:
                v = [int(10 * round(V * (1 - 0.25 * (n - 1 - q) / (n - 1)) / 10)) for q in range(n)]; l = STAT_L[key]
                title = f'Weight moved per workout, {text[0].lower() + text[1:]}'; note = 'Average pounds moved per workout in each part of the range. The orange bar is today.'
                moved = int(10 * round(V * ses * 0.88 / 10))
            mins = 42 * ses
            tm = f'{mins} min' if mins < 120 else f'{round(mins / 60)} hr'
            kp = [[f'{_fmt(moved)} lb', 'weight moved'], [str(ses), 'workout' if ses == 1 else 'workouts'], [_fmt(sum(nsets) * ses), 'sets done'], [tm, 'time training']]
        else:
            i = int(k[1]); W, R = STAT_EX[i]
            if key == '1d':
                v = [w for _, w, _, _ in EXLOG[i][0]]; l = [f'Set {q + 1}' for q in range(len(v))]; title = 'Weight in each set today'; note = 'Pounds in each set today.'
                chg = 'today'; moved = vol[i]
            else:
                dr = min(drop, 5 * int(W * 0.5 // 5))
                v = [int(5 * round((W - dr * (n - 1 - q) / (n - 1)) / 5)) for q in range(n)]; l = STAT_L[key]
                title = f'Top weight, {text[0].lower() + text[1:]}'; note = 'Top set in each part of the range, in pounds. The orange bar is today.'
                chg = f'+{W - v[0]} lb'; moved = int(10 * round(vol[i] * ses_ex * 0.9 / 10))
            kp = [[f'{W} lb', 'top weight'], [chg if key != '1d' else f'{W} × {R}', 'change in this range' if key != '1d' else 'best set today'],
                  [str(ses_ex), 'session' if ses_ex == 1 else 'sessions'], [f'{round(W * (1 + R / 30))} lb', 'estimated one-rep max']]
        out.append({'t': text, 'k': kp, 'title': title, 'v': v, 'l': l, 'note': note, 'moved': f'{_fmt(moved)} lb'})
    return out


def sv_today(k):
    if k == 't':
        rows = ''
        for i, (name, _, _) in enumerate(EX4):
            sets_ = EXLOG[i][0]; w, r = max((w, r) for _, w, r, _ in sets_); last = max(int(x[0].split(' × ')[0]) for x in sets_)
            d = w - last
            rows += (f'<tr><td class="b" style="text-align: left">{name}</td><td class="num">{len(sets_)}</td><td class="num">{w} × {r}</td>'
                     f'<td class="num{" acc b" if d > 0 else " mute"}">{("+" + str(d) + " lb") if d > 0 else "same"}</td></tr>')
        return (f'<section class="card pad col g8"><h2 class="d t2">Exercises today</h2><table class="tbl"><thead><tr><th scope="col" style="text-align: left">Exercise</th><th scope="col" class="num">Sets</th>'
                f'<th scope="col" class="num">Top set</th><th scope="col" class="num">Against last time</th></tr></thead><tbody>{rows}</tbody></table>'
                '<span class="note">The exercises you chose for today\'s workout. Pick one in the drop-down to see only that exercise.</span></section>')
    i = int(k[1]); rows = ''
    for q, (last, w, r, _) in enumerate(EXLOG[i][0]):
        d = w - int(last.split(' × ')[0])
        rows += (f'<tr><td class="d t3">{q + 1}</td><td class="num">{w} lb</td><td class="num">{r}</td>'
                 f'<td class="num{" acc b" if d > 0 else " mute"}">{("+" + str(d) + " lb") if d > 0 else (str(d) + " lb") if d < 0 else "same"}</td></tr>')
    return (f'<section class="card pad col g8"><h2 class="d t2">Sets today</h2><table class="tbl"><thead><tr><th scope="col">Set</th><th scope="col" class="num">Weight</th>'
            f'<th scope="col" class="num">Reps</th><th scope="col" class="num">Against last time</th></tr></thead><tbody>{rows}</tbody></table></section>')


def sv_block(size, k):
    data = sv_data(k); i0 = 0; d = data[i0]
    js = json.dumps(data, ensure_ascii=False).replace('&', '&amp;').replace("'", '&#39;')
    name = 'Total workout' if k == 't' else EX4[int(k[1])][0]
    kp = ''.join(f'<div class="card pad"><div class="kpi"><span class="sv-kn n{" acc" if q == 0 else ""}">{v}</span><span class="sv-kl l">{l}</span></div></div>' for q, (v, l) in enumerate(d['k']))
    cols = 'repeat(2, minmax(0, 1fr))' if size == 'phone' else 'repeat(4, minmax(0, 1fr))'
    chart = (f'<section class="card pad col g12"><h2 class="sv-title d t2">{d["title"]}</h2><div class="st-bars col g6">{stat_bars(d, 150)}</div><span class="st-note note">{d["note"]}</span>'
             '<span class="note">Sample numbers for the mockup.</span></section>')
    score = (f'<section class="card pad col g12"><h2 class="d t2">Overall weight score</h2><div class="row g24"><div class="kpi"><span class="sv-moved n acc">{d["moved"]}</span><span class="l">weight moved (weight × reps × sets)</span></div>'
             f'{kpi("1.6×", "best lift ÷ body weight")}</div><span class="note">For the time range chosen on the slider. The same two numbers rank you on the leaderboards, if you join them.</span></section>')
    slider = f'<section class="card pad col g8">{stat_slider(i0, "Slide, or tap a range. It opens on today.")}</section>'
    top = f'{slider}<div class="grid g12" style="grid-template-columns: {cols}">{kp}</div>'
    if size == 'phone':
        inner = f'{top}{chart}{sv_today(k)}{score}'
    else:
        inner = f'{top}<div class="row top g24"><div class="col g24 grow">{chart}</div><div class="col g24 grow">{sv_today(k)}{score}</div></div>'
    return f'<div class="svb stx col g20" data-k="{k}" data-h="150" data-st=\'{js}\' data-i="{i0}"><span class="sm b" style="color: #FFA35C">{name}</span>{inner}</div>'


SSCRIPT = """class Component extends DCLogic {
  renderVals() {
    return {
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      statPick: (e) => this.statSet(e.currentTarget.closest('.stx'), Number(e.currentTarget.getAttribute('data-i'))),
      statSlide: (e) => this.statSet(e.currentTarget.closest('.stx'), Number(e.currentTarget.value)),
      swT: (e) => { const b = e.currentTarget; const v = !b.classList.contains('on'); b.classList.toggle('on', v); b.setAttribute('aria-checked', v ? 'true' : 'false'); },
      svSave: (e) => {
        const b = e.currentTarget; b.querySelector('.sv-save-t').textContent = 'Saved'; b.setAttribute('aria-label', 'Saved as a workout');
        const m = b.closest('section').querySelector('.sv-save-msg'); m.textContent = 'Saved to your saved workouts. You are still on Stats.'; m.style.display = 'block';
      }
    };
  }
  statSet(sec, i) {
    const all = JSON.parse(sec.getAttribute('data-st'));
    const d = all[i], n = all.length - 1, pct = (100 * i / n).toFixed(3) + '%';
    sec.setAttribute('data-i', i);
    sec.querySelector('.sl-fill').style.width = pct;
    sec.querySelector('.sl-knob').style.left = pct;
    sec.querySelector('.sl-text').textContent = d.t;
    const inp = sec.querySelector('.sl-in');
    if (Number(inp.value) !== i) inp.value = i;
    sec.querySelectorAll('.sl-tick').forEach((t, k) => { t.style.background = k <= i ? '#FFFFFF' : '#5A5A5A'; });
    sec.querySelectorAll('.sl-lab').forEach((b, k) => { b.style.color = k === i ? '#FF7A1A' : '#A3A3A3'; b.style.fontWeight = k === i ? 700 : 400; });
    sec.querySelectorAll('.sv-kn').forEach((el, k) => { el.textContent = d.k[k][0]; });
    sec.querySelectorAll('.sv-kl').forEach((el, k) => { el.textContent = d.k[k][1]; });
    sec.querySelector('.sv-title').textContent = d.title;
    sec.querySelector('.sv-moved').textContent = d.moved;
    sec.querySelector('.st-note').textContent = d.note;
    const h = Number(sec.getAttribute('data-h') || 110), mx = Math.max.apply(null, d.v), lo = Math.min.apply(null, d.v) * 0.6, gap = d.v.length > 8 ? 4 : 8;
    const box = sec.querySelector('.st-bars');
    while (box.firstChild) box.removeChild(box.firstChild);
    const mk = (tag, cls, css, text) => { const el = document.createElement(tag); el.className = cls; el.style.cssText = css; if (text !== undefined) el.textContent = text; return el; };
    const rowA = mk('div', 'row', 'gap:' + gap + 'px;align-items:flex-end;height:' + h + 'px');
    const rowB = mk('div', 'row', 'gap:' + gap + 'px');
    d.v.forEach((v, k) => {
      const col = mk('div', 'col grow g4', 'align-items:center;justify-content:flex-end;height:100%');
      col.appendChild(mk('span', 'xs b', 'white-space:nowrap', v >= 10000 ? (v / 1000).toFixed(1) + 'k' : v));
      col.appendChild(mk('div', 'bar' + (k === d.v.length - 1 ? ' on' : ''), 'width:100%;height:' + Math.max(8, Math.round((v - lo) / ((mx - lo) || 1) * (h - 22))) + 'px'));
      rowA.appendChild(col);
      rowB.appendChild(mk('span', 'xs mute grow', 'text-align:center;white-space:nowrap;overflow:hidden', d.l[k]));
    });
    box.appendChild(rowA); box.appendChild(rowB);
  }
}"""


def stats(size):
    opts = '<option value="t" selected>Total workout (all 4 exercises)</option>' + ''.join(f'<option value="e{i}">{n}</option>' for i, (n, _, _) in enumerate(EX4))
    pick = (f'<label class="col g4" style="{"" if size == "phone" else "max-width: 420px"}"><span class="lbl">Show stats for</span>'
            f'<select class="sel svsel" name="sv" aria-label="Show stats for">{opts}</select></label>'
            '<span class="note">Total workout shows everything you did. The exercises you chose for today are listed under it.</span>')
    blocks = ''.join(sv_block(size, k) for k in SV_KEYS)
    main = f'<div class="sv col g20">{pick}{blocks}</div>'
    wrap = (f'<section class="card pad col g12" aria-label="Finish up this workout"><h2 class="d t2">Finish up this workout</h2><span class="sm mute">Everything is saved. Not finished? Go back to the workout and keep going. Nothing is lost.</span>'
            f'<div class="fld"><label class="lbl" for="wn">Note about this workout</label><input id="wn" class="inp" placeholder="How did it feel?"></div>'
            f'<div class="row g12" style="min-height: 56px"><span class="col grow"><span class="b">Share to friends\' activity</span><span class="sm mute">Off unless you turn it on</span></span><button type="button" role="switch" aria-checked="false" aria-label="Share this workout to friends\' activity" class="sw" onClick="{{{{ swT }}}}"></button></div>'
            f'<div class="row wrap g8"><a href="{href("Player", size)}" class="btn sec s grow" aria-label="Back to the workout to keep going">{ic("back", 20)}Back to the workout</a>'
            f'<button type="button" class="btn sec s grow" onClick="{{{{ svSave }}}}">{ic("save", 20)}<span class="sv-save-t">Save as a workout</span></button></div>'
            f'<span class="sv-save-msg sm b" role="status" style="display: none; padding: 8px 12px; border-radius: 10px; background: rgba(255,122,26,.12); color: #FFA35C"></span></section>')
    done = (f'<div class="finbar" style="position: sticky; z-index: 6; padding: 8px; border-radius: 18px; background: rgba(20,20,20,.96); border: 1.5px solid var(--acc,#FF7A1A); box-shadow: 0 12px 32px rgba(0,0,0,.8); '
            + ('bottom: 96px; margin: 0 12px' if size == 'phone' else 'bottom: 16px; align-self: flex-end; width: 380px; margin-top: auto') + '">'
            f'<a href="{href("Board", size)}" class="btn pri" style="height: 60px; font-size: 20px">Done: see how you compare{ic("next", 22, 2.6)}</a>'
            f'<span class="xs mute" style="display: block; text-align: center; padding-top: 4px">Opens the Leaderboard</span></div>')
    main += wrap
    main += (f'<section class="card pad col g12" aria-label="What a brand new person sees"><h2 class="d t2">Sample: what a brand new person sees</h2>'
             f'<div class="col g8" style="padding: 16px; border-radius: 12px; background: #1C1C1C; align-items: flex-start"><span class="d t3">No workouts yet</span><span class="sm mute">Finish your first workout to see your stats here.</span>'
             f'<a href="{href("Home", size)}" class="btn pri s">Start workout</a></div></section>'
             f'<section class="card pad col g12" aria-label="What a Free user sees after a workout"><h2 class="d t2">Sample: what a Free user sees after a workout</h2>'
             f'<div class="row wrap g8"><span class="tag plain">9,840 lb moved</span><span class="tag plain">14 sets</span><span class="tag plain">48 min</span></div>'
             f'<button type="button" class="btn sec s">{ic("save", 20)}Save as a workout</button>'
             f'<a href="{href("Board", size)}" class="btn pri s">Done</a>'
             f'<span class="note">Done opens the Leaderboard, which shows its locked card: Unlock with Pro to see the Leaderboard, with Go Pro. A Done button there goes to Home. No AI critique button on Free.</span></section>')
    if size == 'phone':
        body = topbar(size, 'Stats') + f'<div class="col g20" style="padding: 0 16px">{main}{left_off(size)}</div>' + done
        return page(size, 'Stats', 'Stats and progress', body, 'Home', resume=False, script=SSCRIPT)
    if size == 'tablet':
        body = topbar(size, 'Stats') + main + left_off(size)
    else:
        body = topbar(size, 'Stats') + f'<div class="row top g24"><div class="grow" style="min-width: 0">{main}</div><div class="col g24" style="width: 320px; flex: none">{left_off(size)}{favorites(size)}</div></div>'
    body += done
    return page(size, 'Stats', f'Stats and progress ({size})', body, 'Home', resume=False, script=SSCRIPT)


# ------------------------------------------------------------------ Social
LINKBTN = 'background: none; border: 0; padding: 0; margin: 0; font: inherit; font-weight: 600; text-align: left; cursor: pointer; color: var(--acc,#FF7A1A); text-decoration: underline; text-underline-offset: 3px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap'
FR_MSG = '<span class="fr-msg sm b" role="status" style="display: none; color: #FFA35C"></span>'
FR_REQ = [('T', 'Taylor#5120'), ('M', 'Morgan#2210')]
FR_MINE = [('J', 'Jordan#0412'), ('S', 'Sam#0088'), ('A', 'Alex#3301')]
FR_FIND = [('C', 'Casey#0077'), ('R', 'Riley#9012'), ('D', 'Drew#4410'), ('K', 'Kai#1203')]
SBTN = 'padding: 0 10px; flex: none'


def _who(n, wired):
    h = ' onClick="{{ frOpen }}"' if wired else ''
    return f'<button type="button" class="fr-who" data-n="{n}" style="{LINKBTN}"{h}>{n}</button>'


def _frow(cls, i, n, wired, btns, show=True):
    return (f'<div class="{cls} row g8" data-n="{n}" style="min-height: 44px{"" if show else "; display: none"}"><span class="av" style="width: 36px; height: 36px; font-size: 14px">{i}</span>'
            f'<span class="row grow" style="min-width: 0">{_who(n, wired)}</span>{btns}</div>')


def qr_svg(px=196):
    n = 25
    def finder(r, c):
        for fr, fc in ((0, 0), (0, n - 7), (n - 7, 0)):
            if fr <= r < fr + 7 and fc <= c < fc + 7:
                y, x = r - fr, c - fc
                return y in (0, 6) or x in (0, 6) or (2 <= y <= 4 and 2 <= x <= 4)
            if fr - 1 <= r < fr + 8 and fc - 1 <= c < fc + 8:
                return False
        return None
    cells = ''
    for r in range(n):
        for c in range(n):
            f = finder(r, c)
            on = f if f is not None else ((r * 7 + c * 13 + (r * c) % 5 + (r ^ c)) % 3 == 0)
            if on:
                cells += f'<rect x="{c}" y="{r}" width="1.02" height="1.02"></rect>'
    return (f'<svg width="{px}" height="{px}" viewBox="-2 -2 {n + 4} {n + 4}" role="img" aria-label="Sample QR code" style="border-radius: 12px; background: #FFFFFF; flex: none">'
            f'<g fill="#000000">{cells}</g></svg>')


def qr_sheet():
    return (f'<div class="qr-ov" style="display: none"><div class="scrim" onClick="{{{{ qrClose }}}}"></div>'
            f'<div role="dialog" aria-modal="true" aria-label="My QR code" class="qr-dlg card col g16" style="position: absolute; top: 96px; left: 50%; transform: translateX(-50%); width: 320px; max-width: calc(100% - 32px); '
            f'padding: 24px; background: #121212; box-shadow: 0 24px 80px rgba(0,0,0,.8); align-items: center; text-align: center">'
            f'<h2 class="d t2">My QR code</h2>{qr_svg()}<span class="col g6"><span class="d t3">TheBigOso#7777</span><span class="sm mute">A friend scans this code to send you a friend request.</span></span>'
            f'<span class="note">This code never expires. Make a new code to stop the old one working.</span>'
            f'<button type="button" class="btn quiet s" style="align-self: stretch">Make a new code</button>'
            f'<button type="button" class="btn sec s" style="align-self: stretch" onClick="{{{{ qrClose }}}}">Close</button><span class="note">Sample code for the mockup.</span></div></div>')


def find_friends(size, wired=False):
    def h(name): return f' onClick="{{{{ {name} }}}}"' if wired else ''
    inp = ' onInput="{{ frFind }}" onChange="{{ frFind }}"' if wired else ''
    ph = 'Search by name or tag'
    search = (f'<label class="row g8 inp"><span style="color: #A6A6A6; display: flex">{ic("search", 20)}</span><span style="position: absolute; left: -9999px">{ph}</span>'
              f'<input type="search" class="fr-q" placeholder="{ph}"{inp} style="flex: 1; min-width: 0; background: transparent; border: 0; outline: 0; color: #FFFFFF; height: 100%"></label>')
    found = ''.join(_frow('fr-hit', i, n, wired, f'<button type="button" class="btn pri s" style="{SBTN}"{h("frAsk")}>Send request</button>', show=False) for i, n in FR_FIND)
    found = f'<div class="fr-list fr-found col g8" style="display: none">{found}<span class="fr-none sm mute" style="display: none">No one found with that name or tag.</span>{FR_MSG}</div>'
    reqs = ''.join(_frow('fr-req', i, n, wired, f'<button type="button" class="btn pri s" data-a="yes" style="{SBTN}"{h("frAnswer")}>Accept</button>'
                                                 f'<button type="button" class="btn quiet s" data-a="no" style="{SBTN}"{h("frAnswer")}>Decline</button>') for i, n in FR_REQ)
    cut = (f'<button type="button" class="btn quiet s" data-a="remove" style="{SBTN}"{h("frCut")}>Remove</button>'
           f'<button type="button" class="btn quiet s" data-a="block" style="{SBTN}"{h("frCut")}>Block</button>')
    mine = ''.join(_frow('fr-mine', i, n, wired, cut) for i, n in FR_MINE) + ''.join(_frow('fr-mine', i, n, wired, cut, show=False) for i, n in FR_REQ)
    def head(t, cls, c): return f'<div class="row between g8"><span class="d t3">{t}</span><span class="{cls} tag plain">{c}</span></div>'
    return f"""<section class="card pad col g12"><h2 class="d t2">Find friends</h2>
{search}{found}
<div class="col g8"><a href="{href('Consent', size)}" class="btn quiet s" style="justify-content: flex-start">{ic('user', 20)}From your contacts</a>
<button type="button" class="btn quiet s" style="justify-content: flex-start">{ic('social', 20)}From Facebook</button>
<button type="button" class="btn quiet s" style="justify-content: flex-start">{ic('link', 20)}Copy an invite link</button>
<button type="button" class="btn quiet s" style="justify-content: flex-start"{h('qrOpen')}>{ic('camera', 20)}Show my QR code</button>
<button type="button" class="btn quiet s" style="justify-content: flex-start"{h('frScan')}>{ic('camera', 20)}Scan a code</button></div>
<div class="line"></div><div class="fr-list fr-reqs col g8">{head('Friend requests', 'fr-reqn', len(FR_REQ))}{reqs}<span class="fr-noreq sm mute" style="display: none">No friend requests right now.</span>{FR_MSG}</div>
<div class="line"></div><div class="fr-list fr-friends col g8">{head('My friends', 'fr-minen', len(FR_MINE))}{mine}<span class="fr-nomine sm mute" style="display: none">No friends yet.</span>{FR_MSG}</div>
<span class="note">Sample people for the mockup. Try typing a name like Casey or Riley in the search box.</span>
<span class="note">Nothing is shared with friends until you turn it on in Profile, under Privacy.</span></section>"""


def feed(wired=False):
    items = [('J', 'Jordan#0412', '2 hours ago', 'New personal record: close-grip dumbbell press, 65 lb × 6', 7, False), ('S', 'Sam#0088', 'This morning', 'Finished a push-pull workout: 6 exercises, 22 sets', 4, True),
             ('A', 'Alex#3301', 'Yesterday', '12-day workout streak', 11, False)]
    out = ''
    for i, n, w, t, c, on in items:
        out += (f'<article class="fr-list card pad col g12"><div class="row g12"><span class="av">{i}</span><span class="col grow" style="min-width: 0; align-items: flex-start">{_who(n, wired)}<span class="xs mute">{w}</span></span></div>'
                f'<p style="font-size: 17px">{t}</p><div class="row g8"><button type="button" class="chip{" on" if on else ""}" aria-pressed="{"true" if on else "false"}">{ic("thumb", 18)}{c} kudos</button></div>{FR_MSG}</article>')
    ph = lambda d: f'<div class="col g6 grow"><div class="ph col g6" style="aspect-ratio: 3 / 4; align-items: center; justify-content: center; max-height: 180px">{ic("camera", 24)}<span class="xs">Your photo</span></div><span class="xs mute">{d}</span></div>'
    out += (f'<article class="card pad col g12"><div class="row g12"><span class="av">T</span><span class="col grow" style="min-width: 0; align-items: flex-start"><span class="b">You posted a progress comparison</span><span class="xs mute">Front pose, today</span></span>'
            f'<button type="button" class="btn quiet s" style="flex: none">Remove</button></div><div class="row g12 top" style="max-width: 320px">{ph("Oct 30")}{ph("Nov 30")}</div>'
            f'<span class="note">Sample: your own posted comparison. Only you see Remove. It takes the post down for every friend and keeps your photos.</span></article>')
    return f'<section class="col g12">{sec("Friends\' activity")}{out}</section>'


SOSCRIPT = """class Component extends DCLogic {
  renderVals() {
    return {
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      frFind: (e) => this.frFind(e),
      frAsk: (e) => this.frAsk(e),
      frAnswer: (e) => this.frAnswer(e),
      frScan: (e) => { const r = this.root(e); this.say(r.querySelector('.fr-reqs'), 'The camera opens here. Scan a friend\u2019s Lift On Record code to send them a friend request. The phone\u2019s own camera works too.'); },
      frCut: (e) => this.frCut(e),
      frOpen: (e) => this.frOpen(e),
      qrOpen: (e) => this.qrOpen(e),
      qrClose: (e) => this.qrClose(e)
    };
  }
  root(e) { return e.currentTarget.closest('.r') || document; }
  say(list, text) {
    const m = list && list.querySelector('.fr-msg');
    if (!m) return;
    m.textContent = text; m.style.display = text ? 'block' : 'none';
  }
  shown(list, sel) { return Array.prototype.slice.call(list.querySelectorAll(sel)).filter((x) => x.style.display !== 'none'); }
  frFind(e) {
    const box = this.root(e).querySelector('.fr-found'), q = (e.currentTarget.value || '').trim().toLowerCase();
    let hits = 0;
    Array.prototype.slice.call(box.querySelectorAll('.fr-hit')).forEach((x) => {
      const on = !!q && x.getAttribute('data-n').toLowerCase().indexOf(q) >= 0;
      x.style.display = on ? 'flex' : 'none'; if (on) hits += 1;
    });
    box.style.display = q ? 'flex' : 'none';
    box.querySelector('.fr-none').style.display = q && !hits ? 'block' : 'none';
    this.say(box, '');
  }
  frAsk(e) {
    const b = e.currentTarget, row = b.closest('.fr-hit'), n = row.getAttribute('data-n');
    b.textContent = 'Request sent'; b.disabled = true; b.className = 'btn quiet s'; b.style.opacity = '.6';
    this.say(row.closest('.fr-list'), 'Request sent to ' + n + '. You are friends once they accept.');
  }
  count(root) {
    const reqs = root.querySelector('.fr-reqs'), mine = root.querySelector('.fr-friends');
    const r = this.shown(reqs, '.fr-req').length, m = this.shown(mine, '.fr-mine').length;
    reqs.querySelector('.fr-reqn').textContent = String(r); mine.querySelector('.fr-minen').textContent = String(m);
    reqs.querySelector('.fr-noreq').style.display = r ? 'none' : 'block';
    mine.querySelector('.fr-nomine').style.display = m ? 'none' : 'block';
  }
  frAnswer(e) {
    const root = this.root(e), b = e.currentTarget, row = b.closest('.fr-req'), n = row.getAttribute('data-n'), yes = b.getAttribute('data-a') === 'yes';
    row.style.display = 'none';
    if (yes) {
      const f = root.querySelector('.fr-friends .fr-mine[data-n="' + n + '"]');
      if (f) f.style.display = 'flex';
    }
    const list = root.querySelector('.fr-reqs');
    if (yes) { this.say(list, 'You and ' + n + ' are now friends. ' + n.split('#')[0] + ' is told.'); this.count(root); return; }
    const m = list.querySelector('.fr-msg'); if (!m) return;
    clearTimeout(list.__undo);
    m.innerHTML = ''; m.style.display = 'flex'; m.style.gap = '12px'; m.style.alignItems = 'center';
    const t = document.createElement('span'); t.textContent = 'Request declined.'; m.appendChild(t);
    const u = document.createElement('button'); u.type = 'button'; u.className = 'btn sec s'; u.textContent = 'Undo'; u.style.flex = 'none';
    u.addEventListener('click', () => { clearTimeout(list.__undo); row.style.display = 'flex'; m.style.display = 'none'; this.count(root); });
    m.appendChild(u);
    list.__undo = setTimeout(() => { m.textContent = n + ' is not told. They can send a new request after 30 days. You can send them one any time.'; }, 10000);
    this.count(root);
  }
  frCut(e) {
    const root = this.root(e), b = e.currentTarget, row = b.closest('.fr-mine'), n = row.getAttribute('data-n'), block = b.getAttribute('data-a') === 'block';
    row.style.display = 'none';
    this.say(root.querySelector('.fr-friends'), block ? n + ' is blocked. They can no longer see anything you share.' : n + ' is removed. They can no longer see what you share.');
    this.count(root);
  }
  frOpen(e) {
    const b = e.currentTarget, n = b.getAttribute('data-n');
    this.say(b.closest('.fr-list'), n + "'s profile page opens here. It shows only what they turned on, and the word Private for the rest.");
  }
  qrOpen(e) {
    const root = this.root(e), ov = root.querySelector('.qr-ov'), dlg = ov.querySelector('.qr-dlg');
    ov.style.display = 'block';
    // place the sheet in the middle of the part of the page that is on screen now
    const rr = root.getBoundingClientRect(), vh = window.innerHeight || rr.height, h = dlg.offsetHeight;
    const top = Math.max(0, -rr.top), bot = Math.min(rr.height, vh - rr.top);
    let y = top + (bot - top - h) / 2;
    y = Math.max(16, Math.min(y, rr.height - h - 16));
    dlg.style.top = Math.round(y) + 'px';
    const c = dlg.querySelector('button'); if (c) c.focus({ preventScroll: true });
  }
  qrClose(e) {
    this.root(e).querySelector('.qr-ov').style.display = 'none';
  }
}"""


BOARD_SIZE = ['phone']

PERIODS = ['1d', '7d', '30d', '90d', '180d', '275d', '1y', '2y', '3y', '4y', '5y']


def period_slider(sel='90d', text='Last 90 days'):
    i = PERIODS.index(sel)
    n = len(PERIODS) - 1
    ticks = ''.join(f'<span style="position: absolute; left: {k / n * 100:.3f}%; top: 14px; width: 2px; height: 16px; margin-left: -1px; background: {"#FFFFFF" if k <= i else "#5A5A5A"}"></span>' for k in range(n + 1))
    labels = ''.join(f'<span class="xs{" b" if k == i else " mute"}" style="position: absolute; left: {k / n * 100:.3f}%; top: 0; transform: translateX(-50%); white-space: nowrap{"; color: #FF7A1A" if k == i else ""}">{p}</span>' for k, p in enumerate(PERIODS))
    return (f'<div class="col g4"><div class="row between"><span class="lbl">Time range</span><span class="sm b">{text}</span></div>'
            f'<div style="padding: 0 18px"><div style="position: relative; height: 44px">'
            f'<div aria-hidden="true" style="position: absolute; left: 0; right: 0; top: 19px; height: 6px; border-radius: 3px; background: #2B2B2B"></div>'
            f'<div aria-hidden="true" class="hl" style="position: absolute; left: 0; top: 19px; height: 6px; border-radius: 3px; width: {i / n * 100:.3f}%"></div>'
            f'<div aria-hidden="true">{ticks}</div>'
            f'<span aria-hidden="true" class="hl" style="position: absolute; left: {i / n * 100:.3f}%; top: 6px; width: 32px; height: 32px; margin-left: -16px; border-radius: 50%; border: 3px solid #FFFFFF; box-shadow: 0 4px 12px rgba(0,0,0,.6)"></span>'
            f'<input type="range" min="0" max="{n}" step="1" value="{i}" aria-label="Time range" aria-valuetext="{text}" style="position: absolute; left: -18px; right: -18px; top: 0; width: calc(100% + 36px); height: 44px; margin: 0; opacity: 0; cursor: pointer">'
            f'</div><div aria-hidden="true" style="position: relative; height: 20px">{labels}</div></div>'
            f'<span class="note">Slide from 1 day up to 5 years.</span></div>')


LB_EX = [('cgpress', 'Close-grip dumbbell press', 50, 8), ('gorillarow', 'Dumbbell gorilla row', 50, 8), ('inclinehammer', 'Incline dumbbell hammer press', 45, 10),
         ('pendlayrow', 'Dumbbell Pendlay row', 95, 8), ('lateralraise', 'Seated dumbbell lateral raise', 20, 12), ('cgpushup', 'Close-grip push-up', 45, 12),
         ('crunch', 'Crunch (hands overhead)', 25, 15), ('declinepushup', 'Decline push-up', 45, 12), ('donkeykick', 'Donkey kick', 30, 15)]
# name, body weight, strength factor, shares the ratio, is me, friend
LB_WHO = [('Jordan#0412', 190, 1.25, True, False, True), ('You', 200, 1.0, True, True, True), ('Alex#3301', 210, 1.1, True, False, True), ('Sam#0088', 180, 0.9, True, False, True),
          ('Taylor#5120', 150, 0.8, False, False, True), ('Morgan#2210', 200, 1.5, True, False, False), ('Casey#0077', 190, 1.4, True, False, False), ('Riley#9012', 210, 1.35, True, False, False),
          ('Drew#4410', 250, 1.6, True, False, False), ('Kai#1203', 160, 1.05, False, False, False), ('Pat#3321', 200, 1.2, True, False, False)]
LB_SES = [1, 2, 8, 24, 48, 72, 96, 180, 270, 360, 440]
# sample ages, same order as LB_WHO
LB_AGE = [34, 36, 41, 27, 19, 33, 45, 38, 52, 24, 67]
LB_AGES = ['All ages', 'Under 20', '20 to 29', '30 to 39', '40 to 49', '50 to 59', '60 to 69', '70 to 79', '80 to 89', '90 to 99', '100 and over']


def lb_data():
    who = []
    for wi, (n, bw, f, share, me, friend) in enumerate(LB_WHO):
        ex = {}
        for ei, (k, _, w0, r0) in enumerate(LB_EX):
            h = (wi * 7 + ei * 13 + 5) % 10            # fixed spread so the sample is stable
            w = max(5, int(5 * round(w0 * f * (0.92 + h * 0.018) / 5)))
            ex[k] = [w, r0 + (h % 3) - 1, round(0.6 + ((wi * 3 + ei * 5) % 9) * 0.05, 2), 0 if (not me and (wi + ei) % 3 == 0) else 1]
        who.append({'n': n, 'bw': bw, 'share': share, 'me': me, 'fr': friend, 'age': LB_AGE[wi], 'ex': ex})
    return {'who': who, 'ex': [{'k': k, 'n': n} for k, n, _, _ in LB_EX], 'ses': LB_SES, 'per': [t for _, t, _, _, _ in STAT_P]}


def lb_rows(data, ex, i, scope, wcs):
    out = []
    for l in data['who']:
        if scope == 'f' and not l['fr']:
            continue
        if wcs and (-(-l['bw'] // 10) * 10) not in wcs:
            continue
        keys = [e['k'] for e in data['ex']] if ex == 'all' else [ex]
        moved = 0; best = None
        for k in keys:
            w, r, act, today = l['ex'][k]
            if i == 0 and not today:
                continue
            moved += int(10 * round(w * 0.85 * r * 4 * data['ses'][i] * act / 10))
            if best is None or w > best[0]:
                best = (w, r)
        if moved <= 0:
            continue
        out.append((moved, l, best))
    out.sort(key=lambda t: -t[0])
    return out


def board():
    data = lb_data(); ex0, i0, scope0, wc0 = 'cgpress', 3, 'f', [190, 200, 210]
    js = json.dumps(data, ensure_ascii=False).replace('&', '&amp;').replace("'", '&#39;')
    def row(rank, moved, l, best):
        me = l['me']; x = f'{best[0] / l["bw"]:.2f}×' if l['share'] else '–'
        return (f'<tr style="{"background: rgba(255,122,26,.12)" if me else ""}"><td class="d t2{" acc" if me else ""}">{rank}</td><td><span class="col"><span class="b">{l["n"]}</span>'
                f'<span class="xs mute">Best set {best[0]} lb × {best[1]}{" · only you see this row" if me else ""}</span></span></td>'
                f'<td class="num">{moved:,} lb</td><td class="num{" mute" if x == "–" else ""}">{x}</td></tr>')
    tr = ''.join(row(k + 1, m, l, bst) for k, (m, l, bst) in enumerate(lb_rows(data, ex0, i0, scope0, wc0)))
    def chip(k, n, on=False, pic=False):
        im = img("cgpress", "", "thumb", "width: 40px; height: 32px; border-radius: 16px") if pic else ''
        return f'<button type="button" class="lb-ex chip{" on" if on else ""}" aria-pressed="{"true" if on else "false"}" data-k="{k}" data-n="{n}" onClick="{{{{ lbEx }}}}" style="{"padding-left: 6px" if pic else ""}">{im}{n}</button>'
    plist = ''.join(f'<button type="button" class="lb-pk lrow" data-k="{e["k"]}" data-n="{e["n"]}" onClick="{{{{ lbPick }}}}" style="width: 100%; text-align: left; color: inherit; font: inherit; cursor: pointer">'
                    f'<span class="b grow">{e["n"]}</span><span class="mute" style="display: flex">{ic("next", 18)}</span></button>' for e in data['ex'])
    picker = (f'<div class="lb-picker col g12" style="display: none; padding: 14px; border-radius: 14px; border: 2px solid #FF7A1A; background: #121212">'
              f'<div class="row between g8"><span class="d t3">Pick an exercise</span><button type="button" class="chip" onClick="{{{{ lbPickOpen }}}}">Close</button></div>'
              f'<label class="row g8 inp"><span style="color: #A6A6A6; display: flex">{ic("search", 20)}</span><span style="position: absolute; left: -9999px">Search exercises</span>'
              f'<input type="search" class="lb-q" placeholder="Search exercises" onInput="{{{{ lbFilter }}}}" onChange="{{{{ lbFilter }}}}" style="flex: 1; min-width: 0; background: transparent; border: 0; outline: 0; color: #FFFFFF; height: 100%"></label>'
              f'<div class="lb-plist col g8" style="max-height: 320px; overflow-y: auto">{plist}</div>'
              '<span class="note">Tap one to rank everyone on it. The real list has all 2,871 exercises; this mockup has nine.</span></div>')
    pick = (f'<div class="col g8"><span class="lbl">Compare on</span><div class="lb-chips row wrap g8">'
            f'{chip("all", "All exercises")}{chip("cgpress", "Close-grip dumbbell press", True, True)}{chip("gorillarow", "Dumbbell gorilla row")}'
            f'<button type="button" class="lb-open chip" onClick="{{{{ lbPickOpen }}}}" style="border-style: dashed; border-color: #5A5A5A">{ic("search", 18)}Pick an exercise</button></div>'
            f'{picker}<span class="note">Tap a button to rank on that exercise. Your starred exercises show here. Pick any exercise in the library to compare on it.</span></div>')
    grid = ''.join(f'<button type="button" class="lb-wc chip{" on" if w in wc0 else ""}" aria-pressed="{"true" if w in wc0 else "false"}" data-w="{w}" onClick="{{{{ lbWc }}}}" style="height: 44px; padding: 0 10px; justify-content: center">{w}{"*" if w == 200 else ""}</button>'
                   for w in range(100, 501, 10))
    wsel = (f'<div class="col g8" style="padding-top: 4px"><div class="row between g12"><span class="lbl">Weight class</span>'
            f'<button type="button" class="chip" onClick="{{{{ lbWcClear }}}}" style="height: 44px; padding: 0 12px">{ic("close", 16, 2.4)}Clear weight class</button></div>'
            f'<button type="button" class="row g8 inp" onClick="{{{{ lbWcOpen }}}}" aria-expanded="false" aria-label="Choose weight classes" style="max-width: 420px; font-weight: 600; text-align: left; color: #FFFFFF; cursor: pointer"><span class="lb-wctext grow">190, 200 and 210 lb classes</span>'
            f'<span style="display: flex; color: #A6A6A6">{ic("chev", 22)}</span></button>'
            f'<div class="lb-wcgrid col g8" style="display: none; padding: 12px; border-radius: 12px; border: 2px solid #FF7A1A; background: #121212"><span class="sm b">Tap the classes to include. 200* is yours.</span>'
            f'<div class="grid g6" style="grid-template-columns: repeat(auto-fill, minmax(58px, 1fr))">{grid}</div><button type="button" class="btn sec s" onClick="{{{{ lbWcOpen }}}}">Done</button></div>'
            f'<a href="WeightClass{SUF[BOARD_SIZE[0]]}.dc.html" class="btn quiet s" style="align-self: flex-start">Open the full weight class list{ic("next", 18, 2.4)}</a>'
            f'<span class="note">Pick one class or several close to yours. Clear weight class shows everyone, whatever they weigh. Classes run from 100 lb to 500 lb in 10 lb steps, named by their top weight like wrestling.</span></div>')
    def sw(k, n, d, on=False):
        return (f'<div class="row g12" style="min-height: 56px; padding: 6px 0; border-top: 1px solid #2B2B2B"><span class="col grow"><span class="b">{n}</span><span class="sm mute">{d}</span></span>'
                f'<button type="button" role="switch" aria-checked="{"true" if on else "false"}" aria-label="{n}" data-k="{k}" onClick="{{{{ lbSw }}}}" class="lb-sw sw{" on" if on else ""}"></button></div>')
    priv = (f'<div class="col" aria-label="Leaderboard privacy"><div class="row between g12" style="padding-bottom: 8px"><span class="lbl">Who sees you here</span>'
            f'<a href="Profile{SUF[BOARD_SIZE[0]]}.dc.html" class="sm b" style="color: #FF7A1A">All privacy settings</a></div>'
            + sw('world', 'Show me to the whole world', 'Off: only you see your row. On: everyone sees your name, tag and how much you lifted.')
            + sw('wc', 'Show me in weight class rankings', 'A separate switch. Off: you only show in the everyone ranking. On: people can tell your weight to within 10 lb.')
            + sw('ratio', 'Show my lift ÷ body weight', 'Off: others see how much you lifted and a dash in the last column.') + '</div>')
    seg = ('<div class="seg" style="width: 230px"><button type="button" class="lb-sc on" aria-pressed="true" data-s="f" onClick="{{ lbScope }}">Friends</button>'
           '<button type="button" class="lb-sc" aria-pressed="false" data-s="w" onClick="{{ lbScope }}">World</button></div>')
    ages = ''.join(f'<button type="button" class="lb-ag chip{" on" if k == 0 else ""}" aria-pressed="{"true" if k == 0 else "false"}" data-a="{k}" onClick="{{{{ lbAge }}}}" style="flex: none">{n}</button>' for k, n in enumerate(LB_AGES))
    age = (f'<div class="lb-age col g8" style="display: none; min-width: 0"><span class="lbl">Age group</span>'
           + (f'<div class="row g8" role="group" aria-label="Age group" style="overflow-x: auto; padding-bottom: 6px">{ages}</div>' if BOARD_SIZE[0] == 'phone' else f'<div class="row wrap g8" role="group" aria-label="Age group">{ages}</div>') +
           '<span class="note">World only. Pick a group to rank against people that age. Your own group comes from the year of birth in your Profile.</span></div>')
    def head(k, n, on=False):
        return (f'<th scope="col" class="num" aria-sort="{"descending" if on else "none"}" style="padding: 0; width: auto; height: auto; vertical-align: bottom">'
                f'<button type="button" class="lb-sort" data-k="{k}" aria-pressed="{"true" if on else "false"}" aria-label="Sort by {n}" onClick="{{{{ lbSort }}}}" '
                f'style="width: 100%; min-height: 48px; padding: 6px 8px; border: 0; border-radius: 9px; font: inherit; cursor: pointer; display: flex; align-items: center; justify-content: flex-end; gap: 2px; text-align: right; '
                f'background: {"rgba(255,122,26,.16)" if on else "transparent"}; color: {"#FF7A1A" if on else "inherit"}">'
                f'<span>{n}</span><span class="lb-arr" aria-hidden="true" style="display: {"flex" if on else "none"}; flex: none">{ic("chev", 14, 2.6)}</span></button></th>')
    return f"""<section class="lbx stx card pad col g16" data-lb='{js}' data-ex="{ex0}" data-i="{i0}" data-s="{scope0}" data-wc="{','.join(str(w) for w in wc0)}" data-sort="m" data-age="0">{sec('Leaderboard', seg)}
{age}
{pick}
{stat_slider(i0)}
<table class="tbl"><thead><tr><th scope="col">Rank</th><th scope="col">Lifter</th>{head('m', 'Weight moved', True)}{head('r', '÷ body weight')}</tr></thead><tbody class="lb-rows">{tr}</tbody></table>
<span class="lb-empty sm mute" style="display: none">Nobody has lifted this in the range, age group and weight classes you picked. Try a longer time range, another age group, or clear the weight class.</span>
{priv}
{wsel}
<p class="note"><span class="lb-sum">You are comparing close-grip dumbbell press, among friends, in the 190, 200 and 210 lb classes, over the last 90 days.</span> Tap Weight moved or ÷ body weight to sort by that column. Weight moved is weight × reps × sets. The last column is the best set divided by body weight. You are hidden from others until you turn on Show me to the whole world, and you stay out of weight class rankings until you turn that on too. A dash in the last column means that lifter keeps the ratio private. A lift more than 20 lb above your previous best is held for review before it counts. Sample names and numbers.</p></section>"""


LBSCRIPT = """class Component extends DCLogic {
  renderVals() {
    const sec = (e) => e.currentTarget.closest('.lbx');
    return {
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      statPick: (e) => { const s = sec(e); s.setAttribute('data-i', e.currentTarget.getAttribute('data-i')); this.lbDraw(s); },
      statSlide: (e) => { const s = sec(e); s.setAttribute('data-i', e.currentTarget.value); this.lbDraw(s); },
      lbScope: (e) => { const s = sec(e); s.setAttribute('data-s', e.currentTarget.getAttribute('data-s')); this.lbDraw(s); },
      lbSort: (e) => { const s = sec(e); s.setAttribute('data-sort', e.currentTarget.getAttribute('data-k')); this.lbDraw(s); },
      lbAge: (e) => { const s = sec(e); s.setAttribute('data-age', e.currentTarget.getAttribute('data-a')); this.lbDraw(s); },
      lbEx: (e) => { const s = sec(e); s.setAttribute('data-ex', e.currentTarget.getAttribute('data-k')); this.lbDraw(s); },
      lbPickOpen: (e) => { const s = sec(e), p = s.querySelector('.lb-picker'); p.style.display = p.style.display === 'none' ? 'flex' : 'none'; },
      lbFilter: (e) => this.lbFilter(e),
      lbPick: (e) => this.lbPick(e),
      lbWcOpen: (e) => { const s = sec(e), g = s.querySelector('.lb-wcgrid'); g.style.display = g.style.display === 'none' ? 'flex' : 'none'; },
      lbWc: (e) => this.lbWc(e),
      lbWcClear: (e) => { const s = sec(e); s.setAttribute('data-wc', ''); this.lbDraw(s); },
      lbSw: (e) => { const b = e.currentTarget, on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); this.lbDraw(sec(e)); }
    };
  }
  lbFilter(e) {
    const s = e.currentTarget.closest('.lbx'), q = String(e.currentTarget.value || '').toLowerCase().trim();
    s.querySelectorAll('.lb-pk').forEach((b) => { b.style.display = b.getAttribute('data-n').toLowerCase().indexOf(q) >= 0 ? 'flex' : 'none'; });
  }
  lbPick(e) {
    const s = e.currentTarget.closest('.lbx'), k = e.currentTarget.getAttribute('data-k'), n = e.currentTarget.getAttribute('data-n');
    if (!s.querySelector('.lb-ex[data-k="' + k + '"]')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'lb-ex chip'; b.setAttribute('data-k', k); b.setAttribute('data-n', n); b.textContent = n;
      b.addEventListener('click', () => { s.setAttribute('data-ex', k); this.lbDraw(s); });
      const box = s.querySelector('.lb-chips');
      box.insertBefore(b, box.querySelector('.lb-open'));
    }
    s.setAttribute('data-ex', k);
    s.querySelector('.lb-picker').style.display = 'none';
    this.lbDraw(s);
  }
  lbWc(e) {
    const s = e.currentTarget.closest('.lbx'), w = e.currentTarget.getAttribute('data-w');
    let cur = (s.getAttribute('data-wc') || '').split(',').filter(Boolean);
    cur = cur.indexOf(w) >= 0 ? cur.filter((x) => x !== w) : cur.concat([w]);
    cur.sort((a, b) => Number(a) - Number(b));
    s.setAttribute('data-wc', cur.join(','));
    this.lbDraw(s);
  }
  lbDraw(s) {
    const d = JSON.parse(s.getAttribute('data-lb'));
    const ex = s.getAttribute('data-ex'), i = Number(s.getAttribute('data-i')), scope = s.getAttribute('data-s');
    const wcs = (s.getAttribute('data-wc') || '').split(',').filter(Boolean).map(Number);
    const sort = s.getAttribute('data-sort') || 'm', age = scope === 'w' ? Number(s.getAttribute('data-age') || 0) : 0;
    const ageOf = (a) => a < 20 ? 1 : a >= 100 ? 10 : Math.floor(a / 10);
    const ageBox = s.querySelector('.lb-age');
    if (ageBox) ageBox.style.display = scope === 'w' ? 'flex' : 'none';
    s.querySelectorAll('.lb-ag').forEach((b) => { const on = Number(b.getAttribute('data-a')) === age; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    s.querySelectorAll('.lb-sort').forEach((b) => { const on = b.getAttribute('data-k') === sort; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.style.background = on ? 'rgba(255,122,26,.16)' : 'transparent'; b.style.color = on ? '#FF7A1A' : 'inherit';
      b.querySelector('.lb-arr').style.display = on ? 'flex' : 'none'; b.parentNode.setAttribute('aria-sort', on ? 'descending' : 'none'); });
    const swOn = (k) => { const b = s.querySelector('.lb-sw[data-k="' + k + '"]'); return b && b.classList.contains('on'); };
    // controls
    s.querySelectorAll('.lb-sc').forEach((b) => { const on = b.getAttribute('data-s') === scope; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    s.querySelectorAll('.lb-ex').forEach((b) => { const on = b.getAttribute('data-k') === ex; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    s.querySelectorAll('.lb-wc').forEach((b) => { const on = wcs.indexOf(Number(b.getAttribute('data-w'))) >= 0; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    const n = d.ses.length - 1, pct = (100 * i / n).toFixed(3) + '%';
    s.querySelector('.sl-fill').style.width = pct;
    s.querySelector('.sl-knob').style.left = pct;
    s.querySelector('.sl-text').textContent = d.per[i];
    const inp = s.querySelector('.sl-in');
    if (Number(inp.value) !== i) inp.value = i;
    s.querySelectorAll('.sl-tick').forEach((t, k) => { t.style.background = k <= i ? '#FFFFFF' : '#5A5A5A'; });
    s.querySelectorAll('.sl-lab').forEach((b, k) => { b.style.color = k === i ? '#FF7A1A' : '#A3A3A3'; b.style.fontWeight = k === i ? 700 : 400; });
    const list = (a) => a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
    const wcText = wcs.length ? list(wcs.map(String)) + ' lb class' + (wcs.length > 1 ? 'es' : '') : 'Everyone, all weights';
    s.querySelector('.lb-wctext').textContent = wcText;
    // ranks
    const rows = [];
    d.who.forEach((l) => {
      if (scope === 'f' && !l.fr) return;
      if (wcs.length && wcs.indexOf(Math.ceil(l.bw / 10) * 10) < 0) return;
      if (age && ageOf(l.age) !== age) return;
      const keys = ex === 'all' ? d.ex.map((x) => x.k) : [ex];
      let moved = 0, best = null;
      keys.forEach((k) => {
        const v = l.ex[k];
        if (i === 0 && !v[3]) return;
        moved += Math.round(v[0] * 0.85 * v[1] * 4 * d.ses[i] * v[2] / 10) * 10;
        if (!best || v[0] > best[0]) best = v;
      });
      if (moved > 0) rows.push({ l: l, moved: moved, best: best, ratio: (l.me || l.share) ? best[0] / l.bw : -1 });
    });
    rows.sort((a, b) => sort === 'r' ? (b.ratio - a.ratio) || (b.moved - a.moved) : b.moved - a.moved);
    const body = s.querySelector('.lb-rows');
    while (body.firstChild) body.removeChild(body.firstChild);
    const mk = (tag, cls, t) => { const el = document.createElement(tag); if (cls) el.className = cls; if (t !== undefined) el.textContent = t; return el; };
    rows.forEach((r, k) => {
      const me = r.l.me, tr = mk('tr');
      if (me) tr.style.background = 'rgba(255,122,26,.12)';
      tr.appendChild(mk('td', 'd t2' + (me ? ' acc' : ''), k + 1));
      const td = mk('td'), col = mk('span', 'col');
      col.appendChild(mk('span', 'b', r.l.n));
      let sub = 'Best set ' + r.best[0] + ' lb \\u00d7 ' + r.best[1];
      if (me) sub += (swOn('world') ? ' \\u00b7 everyone sees this row' : ' \\u00b7 only you see this row') + (swOn('world') && !swOn('ratio') ? ', with a dash in the last column' : '');
      col.appendChild(mk('span', 'xs mute', sub));
      td.appendChild(col); tr.appendChild(td);
      tr.appendChild(mk('td', 'num', r.moved.toLocaleString('en-US') + ' lb'));
      const share = me ? true : r.l.share;
      let x = share ? (r.best[0] / r.l.bw).toFixed(2) + '\\u00d7' : '\\u2013';
      tr.appendChild(mk('td', 'num' + (share ? '' : ' mute'), x));
      body.appendChild(tr);
    });
    s.querySelector('.lb-empty').style.display = rows.length ? 'none' : 'block';
    const exName = ex === 'all' ? 'all exercises together' : (d.ex.filter((x) => x.k === ex)[0] || { n: ex }).n.toLowerCase();
    s.querySelector('.lb-sum').textContent = 'You are comparing ' + exName + ', ' + (scope === 'f' ? 'among friends' : 'against the whole world') + ', ' + (age ? 'in the ' + s.querySelector('.lb-ag[data-a="' + age + '"]').textContent.toLowerCase() + ' age group, ' : '')
      + (wcs.length ? 'in the ' + wcText : 'across every weight') + ', ' + (i === 0 ? 'for today' : 'over the ' + d.per[i].charAt(0).toLowerCase() + d.per[i].slice(1)) + '.';
  }
}"""


def challenge():
    rows = [('1', 'Jordan', '18,420 lb', 100, False), ('2', 'You', '17,900 lb', 97, True), ('3', 'Sam', '12,050 lb', 65, False)]
    out = ''.join(f'<div class="col g6"><div class="row between"><span class="b{" acc" if me else ""}">{r}. {n}</span><span class="d t3">{s}</span></div>'
                  f'<div style="height: 8px; border-radius: 4px; background: #2B2B2B"><div class="{"hl" if me else ""}" style="height: 100%; width: {p}%; border-radius: 4px; {"" if me else "background: #6A6A6A"}"></div></div></div>' for r, n, s, p, me in rows)
    return f"""<section class="card pad col g16"><div class="row between g8"><h2 class="d t2">Most press volume in December</h2><span class="tag hl">Live</span></div>
<span class="sm mute">Ends Dec 31. You are 520 lb behind Jordan.</span><div class="col g12">{out}</div>
<button type="button" class="btn sec s">{ic('plus', 20)}Create a challenge</button><span class="note">Sample names and numbers for the mockup.</span></section>"""


def to_board(size):
    return (f'<a href="{href("Board", size)}" class="lrow" style="border-color: #FF7A1A" aria-label="Open the leaderboard">'
            f'<span class="hl" style="width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex: none">{ic("trophy", 24)}</span>'
            f'<span class="col grow"><span class="b">Leaderboard</span><span class="sm mute">See how you rank against friends and the world</span></span><span class="mute" style="display: flex">{ic("next", 20)}</span></a>')


def social(size):
    BOARD_SIZE[0] = size
    ff = find_friends(size, True) + qr_sheet()
    if size == 'phone':
        anchors = '<div class="seg" style="align-self: flex-start"><a href="#feed" class="on" style="padding: 0 20px">Activity</a></div>'
        body = topbar(size, 'Social') + (f'<div class="col g24" style="padding: 0 16px">{anchors}{to_board(size)}<div id="feed">{feed(True)}</div>'
                                         f'{ff}</div>')
        return page(size, 'Social', 'Social', body, 'Social', script=SOSCRIPT)
    if size == 'tablet':
        body = topbar(size, 'Social') + (f'<div class="row top g24"><div class="col g24 grow">{to_board(size)}{feed(True)}</div>'
                                         f'<div class="col g24 grow">{ff}</div></div>')
    else:
        body = topbar(size, 'Social') + (f'<div class="row top g24"><div class="col g24 grow">{to_board(size)}{feed(True)}</div>'
                                         f'<div class="col g24" style="width: 420px; flex: none">{ff}</div></div>')
    return page(size, 'Social', f'Social ({size})', body, 'Social', sub='Friends', script=SOSCRIPT)


def leaderboard(size):
    BOARD_SIZE[0] = size
    fin = (f'<div class="finbar col g6" style="position: sticky; z-index: 6; padding: 8px; border-radius: 18px; background: rgba(20,20,20,.96); border: 1.5px solid var(--acc,#FF7A1A); box-shadow: 0 12px 32px rgba(0,0,0,.8); '
           + ('bottom: 96px; margin: 0 12px' if size == 'phone' else 'bottom: 16px; align-self: flex-end; width: 480px; margin-top: auto') + '">'
           f'<div class="row g8"><a href="{href("Home", size)}" class="btn pri" style="flex: 1; height: 56px; font-size: 19px">{ic("check", 22, 2.8)}Finish</a>'
           f'<a href="{href("Coach", size)}" class="btn sec" style="flex: 1.5; height: 56px; white-space: nowrap">{ic("coach", 20)}Ask the AI coach</a></div>'
           f'<span class="xs mute" style="text-align: center">Finish goes Home. The AI coach critiques this workout and sets up your next one.</span></div>')
    if size == 'phone':
        body = topbar(size, 'Leaderboard', back='Stats') + f'<div class="col g24" style="padding: 0 16px 24px">{board()}</div>' + fin
        return page(size, 'Board', 'Leaderboard', body, 'Board', resume=False, script=LBSCRIPT)
    body = topbar(size, 'Leaderboard', back='Stats') + f'<div class="col g24" style="max-width: 880px">{board()}</div>' + fin
    return page(size, 'Board', f'Leaderboard ({size})', body, 'Board', resume=False, script=LBSCRIPT)


# ------------------------------------------------------------------ Coach
def thread(size):
    sug = [('frontsquat', 'Dumbbell front squat', '4 × 8 to 10, start at 45 lb'), ('stifflegdl', 'Dumbbell stiff-leg deadlift', '4 × 10, start at 50 lb'), ('situp', 'Sit-up', '3 × 12')]
    rows = ''.join(f'<a href="{href("Player", size)}" class="row g12" style="padding: 8px; border-radius: 10px; background: #1C1C1C">{img(k, "", "thumb", "width: 64px; height: 48px; flex: none")}<span class="col grow"><span class="b">{n}</span><span class="sm mute">{s}</span></span></a>' for k, n, s in sug)
    me = lambda t: f'<div class="hl" style="align-self: flex-end; max-width: 82%; padding: 12px 16px; border-radius: 16px 16px 4px 16px; font-weight: 500">{t}</div>'
    return f"""<div class="col g16">{me('What should I do today?')}
<div class="card pad col g12" style="align-self: flex-start; max-width: 92%; border-radius: 16px 16px 16px 4px"><p>You trained chest and back yesterday, so today is legs and core. Your focus is muscle size, so 8 to 12 reps, with weights from your last session:</p>
<div class="col g8">{rows}</div><button type="button" class="btn pri s">{ic('plus', 20)}Add to today's workout</button></div>
{me('Why is my press stuck?')}
<div class="card pad col g8" style="align-self: flex-start; max-width: 92%; border-radius: 16px 16px 16px 4px"><p>You have hit 50 lb × 8 three sessions in a row. Try 45 lb for 10 to 12 this week, then go back up to 50.</p></div>
<div style="align-self: flex-end; width: 220px; border-radius: 16px 16px 4px 16px; overflow: hidden; border: 1.5px solid var(--acc,#FF7A1A); position: relative">{img('frontsquat', '', 'thumb', 'width: 100%; aspect-ratio: 4 / 3; border-radius: 0; display: block')}
<span style="position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%); width: 48px; height: 48px; border-radius: 24px; background: rgba(0,0,0,.7); display: flex; align-items: center; justify-content: center">{ic('play', 22, 1.9, 'currentColor')}</span>
<span class="row between sm" style="padding: 8px 12px; background: #1C1C1C"><span class="b">My front squat</span><span class="mute">0:14</span></span></div>
<div class="card pad col g8" style="align-self: flex-start; max-width: 92%; border-radius: 16px 16px 16px 4px"><p class="b">I watched your 5 reps. Here is what I see:</p>
<div class="col g6 sm"><span>{ic('check', 16, 2.6)} Depth is good on every rep.</span><span>{ic('check', 16, 2.6)} Heels stay down.</span><span style="color: #FFCB6B">{ic('flag', 16)} Knees drift inward on reps 4 and 5 (0:09, 0:12).</span><span style="color: #FFCB6B">{ic('flag', 16)} Elbows drop as you tire, so the weight tips forward.</span></div>
<p class="sm">Try 5 lb lighter and think "knees out". Send another video next session and I will compare.</p></div>
<span class="note">Not medical advice. If something hurts, stop and see a professional.</span></div>"""


def composer():
    qs = ''.join(f'<button type="button" class="chip">{q}</button>' for q in ['Plan my week', 'Swap an exercise', 'How many sets?'])
    return (f'<div class="col g8"><div class="row g8" style="overflow-x: auto">{qs}</div><label class="row g8"><span style="position: absolute; left: -9999px">Message the coach</span>'
            f'<input class="inp" placeholder="Message the coach" style="min-width: 0"></label>'
            f'<div class="row g8"><button type="button" class="btn quiet s" style="flex: 1">{ic("mic", 20)}Talk</button><button type="button" class="btn quiet s" style="flex: 1">{ic("video", 20)}Add a video</button>'
            f'<button type="button" class="btn pri" style="flex: none" aria-label="Send message">{ic("send", 20)}</button></div>'
            '<span class="note">Talk to the coach out loud, or send a video of your lift and it checks your form.</span></div>')


def coach_ctx(size):
    rows = [('chart', 'Your logs', 'Last session: 14 sets, 9,840 lb moved'), ('workout', 'Your routine', 'Muscle size, push-pull-legs'), ('star', 'Your favorites', '2 starred exercises, 2 starred groups')]
    r = ''.join(f'<div class="row top g12">{ic(i, 20)}<span class="col grow"><span class="b">{t}</span><span class="sm mute">{s}</span></span></div>' for i, t, s in rows)
    return f"""<aside class="card pad col g16"><h2 class="d t2">What the coach can see</h2>{r}<div class="line"></div>
<span class="note">The coach only reads your own data. It never sees your progress photos.</span><a href="{href('Profile', size)}" class="btn sec s">Privacy settings</a></aside>"""


CSCRIPT = """class Component extends DCLogic {
  renderVals() {
    const root = (e) => e.currentTarget.closest('.co');
    const el = (tag, cls, txt, style) => { const x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; if (style) x.setAttribute('style', style); return x; };
    const put = (r, node) => { const t = r.querySelector('.co-thread'); const n = t.querySelector('.note'); t.insertBefore(node, n); node.scrollIntoView({ block: 'nearest' }); };
    const mine = (r, txt) => put(r, el('div', 'hl', txt, 'align-self: flex-end; max-width: 82%; padding: 12px 16px; border-radius: 16px 16px 4px 16px; font-weight: 500'));
    const coach = (r, txt) => { const c = el('div', 'card pad col g8', null, 'align-self: flex-start; max-width: 92%; border-radius: 16px 16px 16px 4px'); c.appendChild(el('p', null, txt)); c.appendChild(el('span', 'xs mute', 'Sample answer for the mockup.')); put(r, c); };
    const ANS = {
      'Plan my week': 'Here is a week built around your muscle size focus: Monday chest and back, Tuesday legs and core, Thursday shoulders and arms, Saturday full body. Wednesday, Friday and Sunday are rest days. Want me to load Monday?',
      'Swap an exercise': 'Which one? If it is the Pendlay row you cut short today, I would swap it for a chest-supported dumbbell row: same 3 sets of 8, easier on the lower back when you are tired.',
      'How many sets?': 'Today you did 14 sets. For your next Chest and Back day I have you at 14 again: 7 pressing and fly sets and 7 rowing sets, so pushing and pulling are even.'
    };
    const ask = (r, t) => { mine(r, t); coach(r, ANS[t] || 'Got it. In the real app I answer this from your logs, your routine and your favorites.'); };
    const send = (r) => { const inp = r.querySelector('.co-msg'); const t = (inp.value || '').trim(); if (!t) { inp.focus(); return; } inp.value = ''; ask(r, t); };
    return {
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      coAccept: (e) => { const c = e.currentTarget.closest('.co-next'); c.querySelector('.co-acts').style.display = 'none'; c.querySelector('.co-saved').style.display = 'flex'; },
      coUndo: (e) => { const c = e.currentTarget.closest('.co-next'); c.querySelector('.co-acts').style.display = 'flex'; c.querySelector('.co-saved').style.display = 'none'; },
      coChange: (e) => { const inp = root(e).querySelector('.co-msg'); inp.value = 'Change my next workout: '; inp.scrollIntoView({ block: 'center' }); inp.focus(); },
      coQuick: (e) => ask(root(e), e.currentTarget.textContent.trim()),
      coSend: (e) => send(root(e)),
      coKey: (e) => { if (e.key === 'Enter') { e.preventDefault(); send(root(e)); } },
      coAdd: (e) => { const b = e.currentTarget; const on = !b.classList.contains('co-on'); b.classList.toggle('co-on', on); b.querySelector('.co-lab').textContent = on ? "Added to today's workout. Tap to undo." : "Add to today's workout"; b.classList.toggle('pri', !on); b.classList.toggle('sec', on); },
      coTalk: (e) => {
        const b = e.currentTarget; const r = root(e); const on = !b.classList.contains('co-on');
        b.classList.toggle('co-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.querySelector('.co-lab').textContent = on ? 'Listening. Tap to stop' : 'Talk';
        b.style.borderColor = on ? '#FF7A1A' : ''; b.style.color = on ? '#FFA35C' : '';
        if (!on) { const inp = r.querySelector('.co-msg'); inp.value = 'Should I go heavier on rows next time?'; inp.focus(); }
      },
      coVideo: (e) => {
        const r = root(e); const f = document.createElement('input'); f.type = 'file'; f.accept = 'video/*';
        f.onchange = () => { const file = f.files && f.files[0]; if (!file) return; mine(r, 'Video: ' + file.name); coach(r, 'I have your video. In the real app I watch each rep and tell you what looks good and what to fix, with the time of each point.'); };
        f.click();
      }
    };
  }
}"""


def coach_review(size):
    li = lambda ok, t: f'<li class="row top g12"><span style="display: flex; flex: none; color: {"#FF7A1A" if ok else "#FFC14D"}">{ic("check" if ok else "flag", 20, 2.6)}</span><span class="grow">{t}</span></li>'
    crit = (f'<section class="card pad col g12" aria-label="Critique of today\'s workout"><div class="col g4"><h2 class="d t2">Critique of today\'s workout</h2><span class="sm mute">Chest and Back, 42 min, 14 sets, 9,840 lb moved</span></div>'
            f'<ul class="col g12" style="list-style: none; margin: 0; padding: 0">'
            + li(True, '<span class="b">Two records.</span> Close-grip dumbbell press at 50 lb × 8 and floor fly at 25 lb × 12. Your press has gone up three sessions in a row.')
            + li(True, '<span class="b">Rows held steady.</span> Gorilla row at 45 lb × 10 for all 4 sets, same reps on the last set as the first.')
            + li(False, '<span class="b">Pendlay row was cut short.</span> You did 2 of 3 sets at 95 lb. It came last, after 12 sets, so it likely ran into fatigue.')
            + li(False, '<span class="b">More pushing than pulling.</span> 8 pressing and fly sets against 6 rowing sets. Evening that out next time keeps the shoulders balanced.')
            + '</ul><span class="note">Sample critique for the mockup. Advice only, not medical advice.</span></section>')
    row = lambda k, n, plan, why: (f'<div class="lrow">{img(k, "", "thumb", "width: 76px; height: 57px; flex: none")}<span class="col grow"><span class="b">{n}</span>'
                                   f'<span class="sm">{plan}</span><span class="xs mute">{why}</span></span></div>')
    nxt = (f'<section class="co-next card pad col g12" aria-label="Your next workout" style="border: 1.5px solid rgba(255,122,26,.55)"><div class="col g4"><h2 class="d t2">Your next workout</h2><span class="sm mute">Chest and Back again, set up from today</span></div>'
           f'<div class="col g8">'
           + row('pendlayrow', 'Pendlay row', '3 × 8 at 95 lb', 'Moved to first, so you finish all 3 sets while fresh')
           + row('cgpress', 'Close-grip dumbbell press', '4 × 8 at 55 lb', 'Up 5 lb after the record, one set fewer')
           + row('gorillarow', 'Dumbbell gorilla row', '4 × 10 at 50 lb', 'Up 5 lb, you had reps to spare')
           + row('floorfly', 'Dumbbell floor fly', '3 × 12 at 25 lb', 'Same weight, aim for a slower lower')
           + f'</div><div class="co-acts row wrap g8"><button type="button" class="btn pri grow" onClick="{{{{ coAccept }}}}">{ic("check", 20, 2.6)}Use this next time</button>'
           f'<button type="button" class="btn sec grow" onClick="{{{{ coChange }}}}">Change it</button></div>'
           f'<div class="co-saved row g12" role="status" style="display: none; padding: 10px 14px; border-radius: 12px; background: rgba(255,122,26,.12); border: 1px solid rgba(255,122,26,.45)">{ic("check", 20, 2.6)}'
           f'<span class="col grow"><span class="b">Saved for next time</span><span class="xs mute">It is in Saved workouts in Pick exercises.</span></span><button type="button" class="chip" onClick="{{{{ coUndo }}}}" style="flex: none">Undo</button></div>'
           f'<a href="{href("Home", size)}" class="btn quiet s">Finish and go Home</a></section>')
    return crit + nxt


def coach(size):
    comp = (composer().replace('<input class="inp" placeholder="Message the coach"', '<input class="inp co-msg" placeholder="Message the AI coach" onKeyDown="{{ coKey }}"')
            .replace('<button type="button" class="chip">', '<button type="button" class="chip" style="flex: none" onClick="{{ coQuick }}">')
            .replace('<button type="button" class="btn quiet s" style="flex: 1">' + ic("mic", 20) + 'Talk</button>', '<button type="button" class="btn quiet s" style="flex: 1" aria-pressed="false" onClick="{{ coTalk }}">' + ic("mic", 20) + '<span class="co-lab">Talk</span></button>')
            .replace('<button type="button" class="btn quiet s" style="flex: 1">' + ic("video", 20) + 'Add a video</button>', '<button type="button" class="btn quiet s" style="flex: 1" onClick="{{ coVideo }}">' + ic("video", 20) + 'Add a video</button>')
            .replace('aria-label="Send message">', 'aria-label="Send message" onClick="{{ coSend }}">')
            .replace('Message the coach', 'Message the AI coach').replace('Talk to the coach out loud', 'Talk to the AI coach out loud'))
    assert comp.count('{{ co') == 7, comp.count('{{ co')
    th = lambda: (thread(size).replace('<div class="col g16">', '<div class="co-thread col g16">', 1)
                  .replace('<button type="button" class="btn pri s">' + ic('plus', 20) + "Add to today's workout</button>", '<button type="button" class="btn pri s" onClick="{{ coAdd }}">' + ic('plus', 20) + '<span class="co-lab">Add to today\'s workout</span></button>'))
    assert th().count('{{ coAdd }}') == 1 and 'co-thread' in th()
    if size == 'phone':
        body = (topbar(size, 'AI coach') + f'<div class="co col g16" style="padding: 0 16px"><span class="sm mute">Uses your logs, routine and favorites.</span>{coach_review(size)}<h2 class="d t2">Keep talking</h2>{th()}{comp}</div>')
        return page(size, 'Coach', 'AI coach', body, 'Coach', resume=False, script=CSCRIPT)
    rw = 320 if size == 'tablet' else 360
    body = topbar(size, 'AI coach') + (f'<div class="co row top g32"><div class="col g20 grow" style="max-width: 760px">{coach_review(size)}<h2 class="d t2">Keep talking</h2>{th()}{comp}</div>'
                                       f'<div style="width: {rw}px; flex: none">{coach_ctx(size)}</div></div>')
    return page(size, 'Coach', f'AI coach ({size})', body, 'Coach', resume=False, script=CSCRIPT)


# ------------------------------------------------------------------ Profile
def fld(i, l, v, t='text', extra=''):
    return f'<div class="fld grow"><label class="lbl" for="{i}">{l}</label><input id="{i}" class="inp" type="{t}" defaultValue="{v}"{extra}></div>'


def qr_svg(px=132):
    """A drawn stand-in for a QR code: three corner squares and a fixed pattern of dots. Not a real code."""
    n, cells = 21, []
    def corner(x, y):
        return 0 <= x < 7 and 0 <= y < 7 and (x in (0, 6) or y in (0, 6) or (2 <= x <= 4 and 2 <= y <= 4))
    def quiet(x, y):
        return (x < 8 and y < 8) or (x > 12 and y < 8) or (x < 8 and y > 12)
    for y in range(n):
        for x in range(n):
            on = corner(x, y) or corner(x - 14, y) or corner(x, y - 14)
            if not on and not quiet(x, y):
                on = ((x * 7 + y * 13 + x * y * 3 + (x ^ y) * 5) % 5) < 2
            if on: cells.append(f'<rect x="{x + 2}" y="{y + 2}" width="1" height="1"></rect>')
    return (f'<svg width="{px}" height="{px}" viewBox="0 0 25 25" role="img" aria-label="Sample QR code" shape-rendering="crispEdges" style="flex: none; border-radius: 10px; background: #FFFFFF">'
            f'<g fill="#0A0A0A">{"".join(cells)}</g></svg>')


def identity():
    qri = ('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
           '<rect x="4" y="4" width="6" height="6" rx="1"></rect><rect x="14" y="4" width="6" height="6" rx="1"></rect><rect x="4" y="14" width="6" height="6" rx="1"></rect><path d="M14 14h2.5v2.5H14zM20 14v.01M17.500 20H20v-2.500M14 20v.01"></path></svg>')
    qr = (f'<div class="qr-box row top g16" role="group" aria-label="My QR code" style="display: none; padding: 14px; border-radius: 12px; border: 2px solid #FF7A1A; background: rgba(255,122,26,.08)">{qr_svg()}'
          f'<div class="col g8 grow" style="min-width: 0"><span class="lbl">My QR code</span><span class="qr-name d t3" style="overflow-wrap: anywhere">TheBigOso#7777</span>'
          f'<span class="sm mute">A friend scans this with their phone camera, or with Scan a code in Lift On Record, to add you.</span>'
          f'<span class="xs mute">This code never expires. Make a new code to stop the old one working.</span>'
          f'<div class="row wrap g8"><button type="button" class="btn quiet s">Make a new code</button><button type="button" class="btn sec s" onClick="{{{{ qrT }}}}">Close</button></div></div></div>')
    return f"""<section class="card pad col g16"><div class="row g16"><span class="av" style="width: 84px; height: 84px; font-size: 32px">R</span>
<div class="col g8 grow" style="min-width: 0"><span class="pf-name d t2">TheBigOso#7777</span><div class="row wrap g8"><button type="button" class="btn quiet s">{ic('camera', 20)}Change photo</button><button type="button" class="qr-btn btn quiet s" aria-expanded="false" onClick="{{{{ qrT }}}}">{qri}Show my QR code</button></div></div></div>
{qr}
<div class="row g8" style="align-items: flex-end"><div class="fld grow"><label class="lbl" for="pn">Profile name (what others see)</label><input id="pn" class="pf-pn inp" defaultValue="TheBigOso" placeholder="Profile name" onInput="{{{{ nameIn }}}}" onChange="{{{{ nameIn }}}}"></div>
<div class="fld" style="width: 104px"><label class="lbl" for="tg">Tag number</label><input id="tg" class="pf-tg inp" defaultValue="#7777" placeholder="#1 to #9999" inputmode="numeric" maxLength="5" onInput="{{{{ nameIn }}}}" onChange="{{{{ nameIn }}}}"></div></div>
<span class="pf-okrow row g8 sm" style="color: #FFB46B"><span class="pf-okic" style="display: flex">{ic('check', 18, 2.6)}</span><span class="pf-ok">TheBigOso#7777 is yours.</span></span><span class="note">Names can repeat. The name and number together are unique, so no two people have the same one. You pick the number: any whole number from 1 to 9999, for example #1, #12, #777 or #7777. In this mockup, #100 and #2026 are already taken so you can see the check.</span>
<div class="row g12"><button type="button" class="btn pri s" data-m="Profile name and tag saved." onClick="{{{{ save }}}}">Save</button><span class="sv-msg sm" role="status" style="color: #FFA35C"></span></div></section>"""


def private_fields():
    return f"""<section class="card pad col g12"><div class="row g8"><h2 class="d t2 grow">Private details</h2><span class="tag plain">{ic('lock', 14)}Only you</span></div>
<div class="row g8">{fld('fn', 'First name', 'Ryan', 'text', ' placeholder="First name"')}{fld('ln', 'Last name', '', 'text', ' placeholder="Last name"')}</div>
{fld('pe', 'Email (used to sign in)', 'you@example.com', 'email', ' placeholder="Email address"')}{fld('ph', 'Phone (optional, lets friends find you)', '', 'tel', ' placeholder="Add a phone number"')}
<div class="col g6">{fld('yb', 'Year of birth', '', 'text', ' placeholder="For example 1990" inputmode="numeric" maxLength="4"')}<span class="note">Used for age group rankings. Never shown to others.</span></div>
<div class="row g12"><button type="button" class="btn pri s" data-m="Private details saved." onClick="{{{{ save }}}}">Save</button><span class="sv-msg sm" role="status" style="color: #FFA35C"></span></div></section>"""


def body_card(size):
    return f"""<section class="card pad col g16"><h2 class="d t2">Body</h2>
<div class="row g8" style="align-items: flex-end">{fld('ht', 'Height', '', 'text', ' placeholder="For example 5 ft 11"')}<div class="fld" style="width: 150px"><span class="lbl">Units</span><div class="seg"><button type="button" class="on" aria-pressed="true" data-u="lb" onClick="{{{{ unit }}}}">lb, ft</button><button type="button" aria-pressed="false" data-u="kg" onClick="{{{{ unit }}}}">kg, cm</button></div></div></div>
<div class="row g12"><button type="button" class="btn pri s" style="flex: none" data-m="Height saved." onClick="{{{{ save }}}}">Save</button><span class="sv-msg sm" role="status" style="color: #FFA35C"></span></div>
<span class="note" style="margin-top: -8px">Your height is also saved when you leave the box or the page.</span>
<div class="row g8" style="align-items: flex-end"><div class="fld grow"><label class="lbl" for="bw">Body weight (<span class="bw-u">lb</span>)</label><input id="bw" class="bw-in inp" inputmode="decimal" placeholder="Type your weight"></div>
<button type="button" class="btn pri s" style="flex: none; height: 52px" onClick="{{{{ logW }}}}">{ic('plus', 20)}Log weight</button></div>
<span class="bw-msg sm" role="status" style="display: none; color: #FFA35C"></span>
<div class="kpi"><span class="bw-latest n">No weigh-in yet</span><span class="l">body weight, latest weigh-in</span></div>
<div class="bw-list col g6"></div>
<div class="ph" style="height: 92px">Body weight trend chart: one point per weigh-in, each saved with its date</div>
<a href="{href('Routine', size)}" class="lrow" style="background: #1C1C1C"><span class="col grow"><span class="b">Workout settings</span><span class="sm mute">Muscle size, push-pull-legs</span></span><span class="mute" style="display: flex">{ic('next', 20)}</span></a></section>"""


def photos(size='phone'):
    def tile(d):
        return (f'<div class="pp col g6"><div class="ph" style="aspect-ratio: 3 / 4; position: relative; overflow: hidden">Your photo'
                f'<button type="button" class="ib" aria-label="Remove the photo from {d}" onClick="{{{{ phDel }}}}" style="position: absolute; right: 4px; top: 4px; width: 32px; height: 32px; border-radius: 16px; background: rgba(0,0,0,.7); color: #FFFFFF"><span aria-hidden="true" style="font-size: 18px; line-height: 1">×</span></button></div>'
                f'<span class="xs mute" style="text-align: center">{d}</span></div>')
    ph = ''.join(tile(d) for d in ['Nov 1', 'Oct 1', 'Sep 1'])
    return f"""<section class="ppx card pad col g12"><div class="row g8"><h2 class="d t2 grow">Progress photos</h2><span class="tag plain">{ic('lock', 14)}Private</span></div>
<div class="pp-grid grid g8" style="grid-template-columns: repeat(4, minmax(0, 1fr))"><div class="col g6"><button type="button" class="ph" aria-label="Add a progress photo" onClick="{{{{ phAdd }}}}" style="aspect-ratio: 3 / 4; color: #FF7A1A; border-color: #FF7A1A">{ic('plus', 28)}</button><span class="xs mute" style="text-align: center">Add</span></div>{ph}</div>
<span class="pp-msg sm" role="status" style="display: none; color: #FFA35C"></span>
<span class="note">Tap Add to take or choose a photo. Tap the X on a photo to remove it. Photos stay private unless you turn on Progress photos under What friends can see.</span>
<a href="{href('Photos', size)}" class="btn sec s">Compare with my last photo</a></section>"""


TOGGLES = [('Workouts done', 'Dates and exercises', False), ('Stats', 'Weights, reps and personal records', True), ('Body weight trend', 'Your weigh-ins over time', False),
           ('Progress photos', 'Off keeps them just for you', False), ('Join leaderboards', 'Show up in friend rankings', True), ('Let people find me', 'By phone number or email', False)]


def privacy():
    def sw(n, d, on, grp):
        return (f'<div class="row g12" style="min-height: 56px; padding: 6px 0; border-bottom: 1px solid #2B2B2B"><span class="col grow"><span class="b">{n}</span><span class="sm mute">{d}</span></span>'
                f'<button type="button" role="switch" aria-checked="{"true" if on else "false"}" aria-label="{n}" data-g="{grp}" data-n="{n}" onClick="{{{{ swT }}}}" class="sw{" on" if on else ""}"></button></div>')
    rows = ''.join(sw(n, d, on, 'f') for n, d, on in TOGGLES)
    WORLD = [('Show me to the whole world', 'Your name, tag and how much you lifted', False), ('Show me in weight class rankings', 'People can tell your weight to within 10 lb', False), ('Show my lift ÷ body weight', 'Off shows a dash to others', False)]
    wrows = ''.join(sw(n, d, on, 'w') for n, d, on in WORLD)
    shown = ''.join(f'<li class="row g8 sm">{ic("check", 16, 2.6)}{n}</li>' for n, _, on in TOGGLES if on)
    hidden = ', '.join(n for n, _, on in TOGGLES if not on)
    prev = (f'<div class="fr-prev col g12" style="display: none; padding: 14px; border-radius: 12px; border: 2px solid #FF7A1A; background: rgba(255,122,26,.08)">'
            f'<div class="row between g8"><span class="b">What a friend sees</span><button type="button" class="chip" onClick="{{{{ prevT }}}}">Close</button></div>'
            f'<div class="row g12"><span class="av" style="width: 48px; height: 48px">R</span><span class="col"><span class="fr-name d t3">TheBigOso#7777</span><span class="xs mute">Profile name and tag are always shown to friends</span></span></div>'
            f'<div class="col g4"><span class="lbl">Shown to friends</span><ul class="fr-on col g4" style="list-style: none; margin: 0; padding: 0; color: #FFB46B">{shown}</ul></div>'
            f'<div class="col g4"><span class="lbl">Hidden from friends</span><span class="fr-off sm mute">{hidden}</span></div>'
            '<span class="note">Your first and last name, email, phone and body weight number are never shown here.</span></div>')
    return f"""<section class="prx card pad col g12"><div class="col g4"><h2 class="d t2">What friends can see</h2><span class="sm mute">Everything is private until you turn it on. Tap a switch to change it.</span></div>
<div class="col">{rows}</div><button type="button" class="btn sec s" onClick="{{{{ prevT }}}}">Preview what friends see</button>{prev}
<div class="col g4" style="padding-top: 8px"><h2 class="d t2">What the world can see</h2><span class="sm mute">The same three switches as under the leaderboard. All off until you turn them on.</span></div>
<div class="col">{wrows}</div></section>"""


def contacts_card(size):
    box = 'display: none; padding: 14px; border-radius: 12px; border: 2px solid #FF7A1A; background: rgba(255,122,26,.08)'
    return f"""<section class="card pad col g12"><h2 class="d t2">Contacts</h2>
<div class="row g12" style="min-height: 56px; padding: 6px 0"><span class="col grow"><span class="b">Find friends from my contacts</span><span class="sm mute">Off until you allow it. Asks your permission first.</span></span>
<button type="button" role="switch" aria-checked="false" aria-label="Find friends from my contacts" data-a="sw" onClick="{{{{ ct }}}}" class="ct-sw sw"></button></div>
<div class="ct-ask col g12" style="{box}"><span class="b">Allow Lift On Record to check your contacts?</span><span class="sm mute">We only look for contacts who already use Lift On Record. Your contact list is never uploaded or kept, and nobody is added or messaged unless you tap.</span>
<div class="row wrap g8"><button type="button" class="btn pri s" data-a="allow" onClick="{{{{ ct }}}}">Allow contacts</button><button type="button" class="btn sec s" data-a="no" onClick="{{{{ ct }}}}">Not now</button></div>
<span class="note">In the app, the full permission screen opens here. <a href="{href('Consent', size)}" style="color: #FFA35C; text-decoration: underline">See that screen</a></span></div>
<button type="button" class="btn sec s" data-a="del" onClick="{{{{ ct }}}}">Delete my contact matches</button>
<div class="ct-del col g12" style="{box}"><span class="b">Delete your contact matches?</span><span class="sm mute">This removes the contact details we stored to find matches, and the friend suggestions that came from them. Friends you already accepted stay friends.</span>
<div class="row wrap g8"><button type="button" class="btn pri s" data-a="delyes" onClick="{{{{ ct }}}}">Delete</button><button type="button" class="btn sec s" data-a="delno" onClick="{{{{ ct }}}}">Keep them</button></div></div>
<span class="ct-msg sm" role="status" style="display: none; color: #FFA35C"></span></section>"""


def settings_card():
    return f"""<section class="card pad col g12"><h2 class="d t2">Settings</h2>
<button type="button" class="btn sec s" data-m="This opens the place where you bought your plan: the App Store, Google Play or web billing. You change or cancel it there." onClick="{{{{ save }}}}">Manage subscription</button>
<span class="sv-msg sm" role="status" style="color: #FFA35C"></span>
<span class="xs mute">If the plan was cancelled, a line here reads: Pro ends on 14 January. 9 days left.</span>
<button type="button" class="btn sec s" aria-expanded="false" onClick="{{{{ rrT }}}}">Recently removed workouts</button>
<div class="rr-box col g8" style="display: none; padding: 12px; border-radius: 12px; background: #1C1C1C">
<span class="sm mute">Saved workouts you removed in the last 30 days. After 30 days they cannot be restored.</span>
<div class="rr-row row g8" style="min-height: 44px"><span class="col grow" style="min-width: 0"><span class="b">Leg day</span><span class="xs mute">27 days left</span></span><button type="button" class="btn sec s" style="flex: none" onClick="{{{{ rrRestore }}}}">Restore</button></div>
<div class="rr-row row g8" style="min-height: 44px"><span class="col grow" style="min-width: 0"><span class="b">Full body, short</span><span class="xs mute">3 days left</span></span><button type="button" class="btn sec s" style="flex: none" onClick="{{{{ rrRestore }}}}">Restore</button></div>
<span class="rr-msg sm b" role="status" style="display: none; color: #FFA35C"></span></div>
<div class="fld"><span class="lbl" id="lbs">Leaderboard opens sorted by</span><div class="seg" role="group" aria-labelledby="lbs"><button type="button" class="on" aria-pressed="true" style="padding: 0 6px" onClick="{{{{ lbSort }}}}">Weight moved</button><button type="button" aria-pressed="false" style="padding: 0 6px" onClick="{{{{ lbSort }}}}">Lift ÷ body weight</button></div></div>
<span class="lb-msg sm" role="status" style="display: none; color: #FFA35C"></span></section>"""


def security(size):
    return f"""<section class="card pad col g12"><h2 class="d t2">Sign-in</h2>
<span class="sm mute">Signed in as you@example.com with Facebook.</span>
<div class="row wrap g8"><a href="{href('Main', size)}" class="btn pri s">{ic('out', 20)}Sign out</a><button type="button" class="btn quiet s" data-m="Facebook is disconnected. You can still sign in with your email." onClick="{{{{ save }}}}">Disconnect Facebook</button></div>
<span class="sv-msg sm" role="status" style="color: #FFA35C"></span>
<span class="note">Sign out takes you back to the sign-in screen. Two-factor sign-in is not set up yet; it comes later.</span></section>"""


PRSCRIPT = """class Component extends DCLogic {
  renderVals() {
    return {
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      nameIn: (e) => this.nameIn(e),
      save: (e) => this.save(e),
      unit: (e) => this.unit(e),
      logW: (e) => this.logW(e),
      phAdd: (e) => this.phAdd(e),
      phDel: (e) => this.phDel(e),
      swT: (e) => this.swT(e),
      prevT: (e) => this.prevT(e),
      qrT: (e) => this.qrT(e),
      rrT: (e) => { const b = e.currentTarget, x = b.parentElement.querySelector('.rr-box'), open = x.style.display === 'none'; x.style.display = open ? 'flex' : 'none'; b.setAttribute('aria-expanded', open ? 'true' : 'false'); },
      rrRestore: (e) => { const row = e.currentTarget.closest('.rr-row'), box = row.closest('.rr-box'), n = row.querySelector('.b').textContent, m = box.querySelector('.rr-msg'); row.style.display = 'none'; m.textContent = n + ' is back in Saved workouts, with the same exercises and numbers.'; m.style.display = 'block'; },
      ct: (e) => this.ct(e),
      lbSort: (e) => this.lbSort(e)
    };
  }
  root(e) { return e.currentTarget.closest('.r') || document; }
  tagCheck(root) {
    const tg = root.querySelector('.pf-tg');
    // digits only, no leading zeros, at most 4 digits: 1 to 9999
    const digits = String(tg.value || '').replace(/[^0-9]/g, '').replace(/^0+/, '').slice(0, 4);
    const shown = '#' + digits;
    if (tg.value !== shown) tg.value = shown;
    const name = (root.querySelector('.pf-pn').value || '').trim();
    const taken = ['100', '2026'];
    let ok = true, text = '';
    if (!name) { ok = false; text = 'Type a profile name.'; }
    else if (!digits) { ok = false; text = 'Pick a number from 1 to 9999.'; }
    else if (taken.indexOf(digits) >= 0) { ok = false; text = name + shown + ' is taken. Pick another number.'; }
    else text = name + shown + ' is free and yours.';
    return { ok: ok, text: text, full: (name || 'Name') + shown };
  }
  nameIn(e) {
    const root = this.root(e), r = this.tagCheck(root);
    root.querySelector('.pf-ok').textContent = r.text;
    root.querySelector('.pf-okrow').style.color = r.ok ? '#FFB46B' : '#FF6B6B';
    root.querySelector('.pf-okic').style.display = r.ok ? 'flex' : 'none';
    if (r.ok) {
      root.querySelector('.pf-name').textContent = r.full;
      const fr = root.querySelector('.fr-name');
      if (fr) fr.textContent = r.full;
      const qn = root.querySelector('.qr-name');
      if (qn) qn.textContent = r.full;
    }
    return r;
  }
  save(e) {
    const sec = e.currentTarget.closest('section');
    const msg = sec.querySelector('.sv-msg');
    if (sec.querySelector('.pf-pn')) {
      const r = this.nameIn(e);
      if (msg) msg.textContent = r.ok ? e.currentTarget.getAttribute('data-m') : 'Not saved. ' + r.text;
      return;
    }
    if (msg) msg.textContent = e.currentTarget.getAttribute('data-m');
  }
  qrT(e) {
    const sec = e.currentTarget.closest('section');
    const box = sec.querySelector('.qr-box'), btn = sec.querySelector('.qr-btn');
    const open = box.style.display === 'none';
    box.style.display = open ? 'flex' : 'none';
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && box.scrollIntoView) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  ct(e) {
    const sec = e.currentTarget.closest('section'), a = e.currentTarget.getAttribute('data-a');
    const sw = sec.querySelector('.ct-sw'), ask = sec.querySelector('.ct-ask'), del = sec.querySelector('.ct-del'), msg = sec.querySelector('.ct-msg');
    const set = (on) => { sw.classList.toggle('on', on); sw.setAttribute('aria-checked', on ? 'true' : 'false'); };
    let text = '';
    if (a === 'sw') {
      del.style.display = 'none';
      if (sw.classList.contains('on')) { set(false); text = 'Off. We no longer check your contacts.'; }
      else ask.style.display = ask.style.display === 'none' ? 'flex' : 'none';
    }
    if (a === 'allow') { set(true); ask.style.display = 'none'; text = 'On. Contacts who already use Lift On Record show up under Find friends.'; }
    if (a === 'no') { ask.style.display = 'none'; text = 'Still off. Nothing was checked.'; }
    if (a === 'del') { ask.style.display = 'none'; del.style.display = del.style.display === 'none' ? 'flex' : 'none'; }
    if (a === 'delyes') { del.style.display = 'none'; text = 'Contact matches deleted. Friends you already accepted stay friends.'; }
    if (a === 'delno') { del.style.display = 'none'; text = 'Nothing was deleted.'; }
    msg.textContent = text;
    msg.style.display = text ? 'block' : 'none';
  }
  lbSort(e) {
    const b = e.currentTarget;
    b.parentElement.querySelectorAll('button').forEach((o) => { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
    const msg = b.closest('section').querySelector('.lb-msg');
    msg.textContent = 'The Leaderboard now opens sorted by ' + b.textContent.trim().replace(/^./, (c) => c.toLowerCase()) + '.';
    msg.style.display = 'block';
  }
  unit(e) {
    const b = e.currentTarget;
    b.parentElement.querySelectorAll('button').forEach((o) => { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
    const sec = b.closest('section');
    sec.querySelector('.bw-u').textContent = b.getAttribute('data-u');
    sec.setAttribute('data-u', b.getAttribute('data-u'));
  }
  logW(e) {
    const sec = e.currentTarget.closest('section');
    const inp = sec.querySelector('.bw-in'), msg = sec.querySelector('.bw-msg');
    const w = Number(String(inp.value).replace(',', '.'));
    msg.style.display = 'block';
    if (!w || w <= 0 || w > 1500) { msg.textContent = 'Type your weight as a number first.'; inp.focus(); return; }
    const u = sec.getAttribute('data-u') || 'lb';
    const text = (Math.round(w * 10) / 10) + ' ' + u;
    sec.querySelector('.bw-latest').textContent = text;
    const row = document.createElement('div');
    row.className = 'row between sm';
    row.style.cssText = 'padding:8px 10px;border-radius:8px;background:#1C1C1C';
    const a = document.createElement('span'); a.className = 'b'; a.textContent = text;
    const b = document.createElement('span'); b.className = 'mute'; b.textContent = 'Today';
    row.appendChild(a); row.appendChild(b);
    const list = sec.querySelector('.bw-list');
    list.insertBefore(row, list.firstChild);
    inp.value = '';
    msg.textContent = 'Weigh-in saved with today\\u2019s date.';
  }
  phTile(box, url) {
    const mk = (tag, cls, css, t) => { const el = document.createElement(tag); el.className = cls; el.style.cssText = css || ''; if (t !== undefined) el.textContent = t; return el; };
    const tile = mk('div', 'pp col g6');
    const ph = mk('div', 'ph', 'aspect-ratio:3 / 4;position:relative;overflow:hidden;border-color:#FF7A1A', url ? '' : 'New photo');
    if (url) { const im = mk('img', '', 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover'); im.src = url; im.alt = 'Progress photo added today'; ph.appendChild(im); }
    const x = mk('button', 'ib', 'position:absolute;right:4px;top:4px;width:32px;height:32px;border-radius:16px;background:rgba(0,0,0,.7);color:#FFFFFF;font-size:18px;line-height:1', '\\u00d7');
    x.type = 'button'; x.setAttribute('aria-label', 'Remove the photo from today');
    x.addEventListener('click', () => this.phRemove(tile));
    ph.appendChild(x); tile.appendChild(ph);
    tile.appendChild(mk('span', 'xs mute', 'text-align:center', 'Today'));
    const grid = box.querySelector('.pp-grid');
    grid.insertBefore(tile, grid.children[1] || null);
    this.phSay(box, 'Photo added. It is private.');
  }
  phSay(box, t) { const m = box.querySelector('.pp-msg'); m.textContent = t; m.style.display = 'block'; }
  phAdd(e) {
    const box = e.currentTarget.closest('.ppx');
    let done = false;
    try {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*';
      inp.addEventListener('change', () => {
        const f = inp.files && inp.files[0];
        if (!f || done) return;
        done = true;
        this.phTile(box, URL.createObjectURL(f));
      });
      inp.click();
    } catch (err) { this.phTile(box, ''); }
  }
  phRemove(tile) {
    const box = tile.closest('.ppx');
    tile.parentElement.removeChild(tile);
    this.phSay(box, 'Photo removed.');
  }
  phDel(e) { this.phRemove(e.currentTarget.closest('.pp')); }
  swT(e) {
    const b = e.currentTarget, on = !b.classList.contains('on');
    b.classList.toggle('on', on);
    b.setAttribute('aria-checked', on ? 'true' : 'false');
    this.prevFill(b.closest('section'));
  }
  prevFill(sec) {
    const box = sec.querySelector('.fr-prev');
    if (!box) return;
    const on = box.querySelector('.fr-on'), off = [];
    while (on.firstChild) on.removeChild(on.firstChild);
    sec.querySelectorAll('.sw[data-g="f"]').forEach((s) => {
      if (s.classList.contains('on')) { const li = document.createElement('li'); li.className = 'sm'; li.textContent = '\\u2713 ' + s.getAttribute('data-n'); on.appendChild(li); }
      else off.push(s.getAttribute('data-n'));
    });
    if (!on.firstChild) { const li = document.createElement('li'); li.className = 'sm mute'; li.textContent = 'Nothing else. Only your profile name and tag.'; on.appendChild(li); }
    box.querySelector('.fr-off').textContent = off.length ? off.join(', ') : 'Nothing is hidden.';
  }
  prevT(e) {
    const sec = e.currentTarget.closest('section');
    const box = sec.querySelector('.fr-prev');
    const open = box.style.display === 'none';
    this.prevFill(sec);
    box.style.display = open ? 'flex' : 'none';
    if (open && box.scrollIntoView) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}"""


def my_suggestions():
    return f"""<section class="card pad col g12"><h2 class="d t2">My suggestions</h2>
<div class="col g8" style="padding: 12px; border-radius: 10px; background: #1C1C1C"><div class="row between g8"><span class="b">Close-grip dumbbell press</span><span class="tag hl">Fixed</span></div>
<span class="sm mute">You reported: wrong movement</span><p class="sm"><span class="b">App team:</span> Thanks, you were right. We fixed the elbow path in the latest update.</p></div></section>"""


def profile(size):
    if size == 'phone':
        body = topbar(size, 'Profile', back='Home')
        body += f'<div class="col g20" style="padding: 0 16px 32px">{identity()}{private_fields()}{body_card(size)}{photos(size)}{privacy()}{contacts_card(size)}{settings_card()}{security(size)}{my_suggestions()}</div>'
        return page(size, 'Profile', 'Profile and privacy', body, 'Home', script=PRSCRIPT)
    if size == 'tablet':
        body = topbar(size, 'Profile') + (f'<div class="row top g24"><div class="col g24 grow">{identity()}{private_fields()}{body_card(size)}{my_suggestions()}</div>'
                                          f'<div class="col g24 grow">{privacy()}{photos(size)}{contacts_card(size)}{settings_card()}{security(size)}</div></div>')
    else:
        body = topbar(size, 'Profile') + (f'<div class="row top g24"><div class="col g24 grow">{identity()}{private_fields()}</div><div class="col g24 grow">{body_card(size)}{photos(size)}</div>'
                                          f'<div class="col g24 grow">{privacy()}{contacts_card(size)}{settings_card()}{security(size)}{my_suggestions()}</div></div>')
    return page(size, 'Profile', f'Profile and privacy ({size})', body, 'Home', sub='Profile', script=PRSCRIPT)


# ------------------------------------------------------------------ Consent
def consent_body(size):
    pts = [('Only matches', 'We check which of your contacts already use Lift On Record.'), ('Nothing uploaded', 'Your contacts are scrambled on your phone first. We never upload or keep your contact list.'),
           ('You stay in control', 'Nobody is added or messaged unless you tap.')]
    rows = ''.join(f'<li class="row top g12"><span class="hl" style="width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex: none">{ic("check", 20, 2.6)}</span>'
                   f'<span class="col grow"><span class="b" style="font-size: 17px">{t}</span><span class="mute">{d}</span></span></li>' for t, d in pts)
    return f"""<span class="hl" style="width: 64px; height: 64px; border-radius: 16px; display: flex; align-items: center; justify-content: center">{ic('shield', 34)}</span>
<h1 class="d" style="font-size: 38px">Find friends from your contacts</h1>
<ul class="col g16" style="list-style: none; margin: 0; padding: 0">{rows}</ul>
<div class="col g8" style="margin-top: 8px"><a href="{href('Social', size)}" class="btn pri">Allow contacts</a><a href="{href('Social', size)}" class="btn sec">Not now</a></div>
<span class="note" style="text-align: center">Change this anytime in Profile, under Privacy.</span>"""


def consent(size):
    BOARD_SIZE[0] = size
    if size == 'phone':
        body = f'<div class="col g20" style="padding: 56px 20px 0">{consent_body(size)}</div>'
        return page(size, 'Consent', 'Find friends from your contacts', body, 'Social', resume=False, nav=False)
    under = topbar(size, 'Social') + (f'<div class="row top g24"><div class="col g24" style="width: 380px; flex: none">{feed()}{find_friends(size)}</div><div class="col g24 grow">{board()}</div></div>')
    left = 96 if size == 'tablet' else 256
    ov = (f'<div class="scrim"></div><div role="dialog" aria-modal="true" aria-label="Find friends from your contacts" class="card col g20" '
          f'style="position: absolute; top: 96px; left: {left + (SIZE[size] - left - 520) // 2}px; width: 520px; padding: 32px; background: #121212; box-shadow: 0 24px 80px rgba(0,0,0,.8)">{consent_body(size)}</div>')
    return page(size, 'Consent', f'Find friends from your contacts ({size})', under, 'Social', overlay=ov, script=LBSCRIPT)


# ------------------------------------------------------------------ Menu
MENU = [('Profile', 'user', 'Profile', ''), ('Routine', 'gear', 'Workout settings', 'Muscle size'), ('Workout', 'save', 'Saved workouts', '3'), ('Coach', 'coach', 'AI coach', 'New'),
        ('Social', 'trophy', 'Friends', ''), ('Stats', 'chart', 'Stats', ''), ('Profile', 'gear', 'Settings', ''), ('Profile', 'lock', 'Privacy', ''), ('Dev', 'gear', 'Developer panel', 'Developers')]


def menu_panel(size, w):
    rows = ''
    for f, i, l, badge in [('Exercises', 'list', 'Exercises', '')] + MENU:
        b = f'<span class="tag {"hl" if badge == "New" else "plain"}">{badge}</span>' if badge else ''
        rows += f'<a href="{href(f, size)}" class="nav" style="flex: none">{ic(i, 22)}<span class="grow">{l}</span>{b}</a>'
    gopro = (f'<a href="{href("Paywall", size)}" class="nav" aria-label="Go Pro" style="height: 52px; flex: none; color: #FFA35C; background: rgba(255,122,26,.12); border: 1.5px solid #FF7A1A">'
             f'{ic("star", 22, 1.9, "currentColor")}<span class="grow d" style="font-size: 21px; letter-spacing: .02em; color: #FFFFFF">Go Pro</span>{ic("next", 20, 2.2)}</a>')
    return f"""<div role="dialog" aria-modal="true" aria-label="Menu" class="col g8" style="position: absolute; left: 0; top: 0; bottom: 0; width: {w}px; padding: 20px 14px; background: #0A0A0A; border-right: 1px solid #2B2B2B; box-shadow: 24px 0 80px rgba(0,0,0,.8)">
<div class="row between" style="padding: 0 6px 8px">{wordmark(30)}<a href="{href('Home', size)}" class="ib" aria-label="Close menu">{ic('back')}</a></div>
<a href="{href('Profile', size)}" class="row g12 card" style="padding: 12px"><span class="av" style="width: 52px; height: 52px; font-size: 20px">R</span><span class="col grow"><span class="b" style="font-size: 17px">TheBigOso#7777</span><span class="sm mute">Focus: muscle size</span></span></a>
{gopro}
<nav class="col g4" aria-label="Menu">{rows}</nav><div style="flex: 1"></div>
<a href="Main{SUF[size]}.dc.html" class="nav" style="flex: none; color: #A6A6A6">{ic('out', 22)}Sign out</a></div>"""


def menu(size):
    if size == 'phone':
        under = topbar(size, 'Home') + f'<div class="col g24" style="padding: 0 16px">{searchbox()}{today_card(size, False)}{group_tiles(size, 2)}</div>'
        return page(size, 'Menu', 'Menu', f'<div style="height: 760px; overflow: hidden" class="col g20">{under}</div>{tabbar(size, "Home")}', nav=False,
                    overlay=f'<div class="scrim"></div>{menu_panel(size, 320)}', min_h=844)
    rw = 320 if size == 'tablet' else 360
    under = (topbar(size, 'Home') + f'<div class="row top g32"><div class="col g32 grow"><section class="col g12">{sec("Muscle groups")}{group_tiles(size, 3)}</section></div>'
             f'<div class="col g24" style="width: {rw}px; flex: none">{today_card(size, False)}{favorites(size)}</div></div>')
    if size == 'tablet':
        return page(size, 'Menu', 'Menu (tablet)', under, 'Home', overlay=f'<div class="scrim"></div>{menu_panel(size, 360)}', min_h=844)
    pop = ''.join(f'<a href="{href(f, size)}" class="nav sub" style="color: #FFFFFF">{ic(i, 20)}{l}</a>' for f, i, l, _ in [MENU[0], MENU[1], MENU[6], MENU[7]])
    ov = (f'<div role="menu" aria-label="Account menu" class="card col g4" style="position: absolute; left: 16px; bottom: 96px; width: 272px; padding: 8px; background: #1C1C1C; box-shadow: 0 24px 80px rgba(0,0,0,.8)">'
          f'<div class="col" style="padding: 8px 14px 10px"><span class="b">TheBigOso#7777</span><span class="sm mute">you@example.com</span></div>'
          f'<a href="{href("Paywall", size)}" class="nav sub" aria-label="Go Pro" style="color: #FFA35C; background: rgba(255,122,26,.12); border: 1.5px solid #FF7A1A">{ic("star", 20, 1.9, "currentColor")}'
          f'<span class="grow d" style="font-size: 19px; letter-spacing: .02em; color: #FFFFFF">Go Pro</span>{ic("next", 18, 2.2)}</a>{pop}<div class="line"></div>'
          f'<a href="Main.desktop.dc.html" class="nav sub">{ic("out", 20)}Sign out</a></div>')
    return page(size, 'Menu', 'Account menu (desktop)', under, 'Home', overlay=ov)


DVSCRIPT = """class Component extends DCLogic {
  renderVals() {
    const root = (e) => e.currentTarget.closest('.dv');
    const el = (tag, cls, txt, style) => { const x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; if (style) x.setAttribute('style', style); return x; };
    const addTicket = (r, title, kind) => {
      const n = Number(r.getAttribute('data-next')); r.setAttribute('data-next', String(n + 1));
      const row = el('div', 'row g12', null, 'min-height: 52px; padding: 6px 0; border-top: 1px solid #2B2B2B');
      row.appendChild(el('span', 'b', 'GYM-' + n, 'width: 68px; flex: none'));
      row.appendChild(el('span', 'grow', title));
      row.appendChild(el('span', 'tag hl', kind || 'New'));
      const list = r.querySelector('.dv-recent'); list.insertBefore(row, list.firstChild);
      return 'GYM-' + n;
    };
    const bubble = (r, mine, txt) => {
      const b = el('div', mine ? 'hl' : 'col g8', mine ? txt : null, mine ? 'align-self: flex-end; max-width: 82%; padding: 12px 16px; border-radius: 16px 16px 4px 16px; font-weight: 500' : 'align-self: flex-start; max-width: 92%; padding: 14px 16px; border-radius: 16px 16px 16px 4px; background: #1C1C1C');
      r.querySelector('.dv-chat').appendChild(b); return b;
    };
    const send = (r) => {
      const inp = r.querySelector('.dv-msg'); const t = (inp.value || '').trim(); if (!t) { inp.focus(); return; }
      inp.value = '';
      bubble(r, true, t);
      const title = (t.charAt(0).toUpperCase() + t.slice(1)).replace(/[.!?]+$/, '').slice(0, 70);
      const b = bubble(r, false); b.setAttribute('data-title', title);
      const p = el('p'); p.appendChild(document.createTextNode('Drafted a ticket: ')); p.appendChild(el('span', 'b', title)); p.appendChild(document.createTextNode('. Create it?')); b.appendChild(p);
      const acts = el('div', 'row wrap g8 dv-acts');
      const a = el('button', 'btn pri s', 'Approve'); a.type = 'button'; a.setAttribute('data-act', 'ok');
      const ed = el('button', 'btn quiet s', 'Edit first'); ed.type = 'button'; ed.setAttribute('data-act', 'edit');
      acts.appendChild(a); acts.appendChild(ed); b.appendChild(acts);
      b.scrollIntoView({ block: 'nearest' });
    };
    return {
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      dvSend: (e) => send(root(e)),
      dvKey: (e) => { if (e.key === 'Enter') { e.preventDefault(); send(root(e)); } },
      dvChat: (e) => {
        const btn = e.target.closest('[data-act]'); if (!btn) return;
        const r = root(e); const b = btn.closest('[data-title]'); const title = b.getAttribute('data-title');
        const acts = b.querySelector('.dv-acts');
        if (btn.getAttribute('data-act') === 'ok') {
          const id = addTicket(r, title, 'New');
          acts.replaceWith(el('span', 'sm b', 'Created ' + id + '. It is at the top of Recent tickets.', 'color: #FFA35C'));
        } else {
          r.querySelector('.dv-title').value = title; r.querySelector('.dv-desc').value = '';
          acts.replaceWith(el('span', 'sm mute', 'Moved to Add a ticket. Change it there and press Create ticket.'));
          const f = r.querySelector('.dv-title'); f.scrollIntoView({ block: 'center' }); f.focus();
        }
      },
      dvKind: (e) => {
        root(e).querySelectorAll('.dv-kind').forEach((c) => { const me = c === e.currentTarget; c.classList.toggle('on', me); c.setAttribute('aria-pressed', me ? 'true' : 'false'); });
      },
      dvSw: (e) => { const b = e.currentTarget; const v = !b.classList.contains('on'); b.classList.toggle('on', v); b.setAttribute('aria-checked', v ? 'true' : 'false'); },
      dvCreate: (e) => {
        const r = root(e); const t = r.querySelector('.dv-title'); const d = r.querySelector('.dv-desc'); const out = r.querySelector('.dv-out');
        const title = (t.value || '').trim();
        if (!title) { out.textContent = 'Give the ticket a title first.'; out.style.color = '#FF8A7A'; t.focus(); return; }
        const kind = r.querySelector('.dv-kind.on').textContent;
        const shot = r.querySelector('.dv-shot').classList.contains('on');
        const id = addTicket(r, title, kind);
        out.textContent = 'Created ' + id + ' (' + kind + (shot ? ', with the screen attached' : ', no screen attached') + '). It is at the top of Recent tickets.'; out.style.color = '#FFA35C';
        t.value = ''; d.value = '';
      },
      dvPpl: (e) => {
        const btn = e.target.closest('[data-act]'); if (!btn) return;
        const r = root(e); const act = btn.getAttribute('data-act');
        if (act === 'rm') {
          const row = btn.closest('.dv-p'); const name = row.getAttribute('data-n'); row.remove();
          const f = el('button', 'chip', name); f.type = 'button'; f.setAttribute('data-act', 'add'); f.setAttribute('data-n', name); r.querySelector('.dv-friends-list').appendChild(f);
        } else if (act === 'open') {
          const box = r.querySelector('.dv-friends'); const open = box.classList.contains('pk-hide'); box.classList.toggle('pk-hide', !open); btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        } else if (act === 'add') {
          const name = btn.getAttribute('data-n'); btn.remove();
          const row = el('div', 'dv-p row g12', null, 'min-height: 56px; padding: 6px 0; border-top: 1px solid #2B2B2B'); row.setAttribute('data-n', name);
          row.appendChild(el('span', 'av', name.charAt(0), 'width: 36px; height: 36px; font-size: 14px'));
          const c = el('span', 'col grow'); c.appendChild(el('span', 'b', name)); c.appendChild(el('span', 'sm mute', 'Developer, added just now')); row.appendChild(c);
          const x = el('button', 'btn quiet s', 'Remove'); x.type = 'button'; x.setAttribute('data-act', 'rm'); row.appendChild(x);
          r.querySelector('.dv-plist').appendChild(row);
        }
        const left = r.querySelectorAll('.dv-friends-list [data-act="add"]').length;
        r.querySelector('.dv-nofriends').classList.toggle('pk-hide', left > 0);
      }
    };
  }
}"""


def dev(size):
    me = lambda x: f'<div class="hl" style="align-self: flex-end; max-width: 82%; padding: 12px 16px; border-radius: 16px 16px 4px 16px; font-weight: 500">{x}</div>'
    only = (f'<div class="row g12" role="note" style="padding: 10px 14px; border-radius: 12px; background: #1C1C1C; border: 1px dashed #5A5A5A">{ic("lock", 20)}'
            '<span class="sm">Only people with developer status see this panel. You decide who has it. For everyone else it does not exist.</span></div>')
    talk = f"""<section class="card pad col g12"><div class="col g4"><h2 class="d t2">Talk to Claude</h2><span class="sm mute">Describe a change in plain words. Claude drafts the ticket and asks before creating it.</span></div>
<div class="dv-chat col g12" onClick="{{{{ dvChat }}}}">{me('The rest timer should make a sound when it hits zero')}
<div class="col g8" data-title="Rest timer sound and vibration at zero" style="align-self: flex-start; max-width: 92%; padding: 14px 16px; border-radius: 16px 16px 16px 4px; background: #1C1C1C"><p>Drafted a ticket: <span class="b">Rest timer sound and vibration at zero</span>, layer 2, with a switch in Workout settings. Create it?</p>
<div class="dv-acts row wrap g8"><button type="button" class="btn pri s" data-act="ok">Approve</button><button type="button" class="btn quiet s" data-act="edit">Edit first</button></div></div></div>
<div class="row g8"><label class="grow" style="min-width: 0"><span style="position: absolute; left: -9999px">Message Claude</span><input class="inp dv-msg" placeholder="Message Claude" onKeyDown="{{{{ dvKey }}}}"></label><button type="button" class="btn pri" style="flex: none" aria-label="Send message" onClick="{{{{ dvSend }}}}">{ic("send", 20)}</button></div></section>"""
    kinds = ''.join(f'<button type="button" class="dv-kind chip{" on" if k == "Change" else ""}" aria-pressed="{"true" if k == "Change" else "false"}" onClick="{{{{ dvKind }}}}">{k}</button>' for k in ['Bug', 'Change', 'New idea'])
    add = f"""<section class="card pad col g12"><h2 class="d t2">Add a ticket</h2>
<div class="fld"><label class="lbl" for="dt">Title</label><input id="dt" class="inp dv-title" placeholder="Short name for the ticket"></div>
<div class="fld"><label class="lbl" for="dd">What should happen?</label><textarea id="dd" class="inp dv-desc" style="height: 88px; padding: 12px 14px; resize: none" placeholder="Describe it the way you would say it"></textarea></div>
<div class="row wrap g8">{kinds}</div>
<div class="row between g12" style="min-height: 48px"><span class="col"><span class="b">Attach the screen I was on</span><span class="sm mute">Adds a screenshot and the screen name</span></span><button type="button" role="switch" aria-checked="true" aria-label="Attach the screen I was on" class="sw on dv-shot" onClick="{{{{ dvSw }}}}"></button></div>
<button type="button" class="btn pri" onClick="{{{{ dvCreate }}}}">Create ticket</button><span class="dv-out sm b" role="status"></span><span class="note">Goes to the ticket list and GitHub issues as the next GYM number.</span></section>"""
    rows = ''.join(f'<div class="row g12" style="min-height: 52px; padding: 6px 0; border-top: 1px solid #2B2B2B"><span class="b" style="width: 68px; flex: none">{n}</span><span class="grow">{x}</span><span class="tag plain">{s}</span></div>'
                   for n, x, s in [('GYM-76', 'Workout done merged into Stats', 'Open'), ('GYM-75', 'Go Pro page: choose your subscription', 'Open'), ('GYM-74', 'Free plan ad after sign-in, once a day', 'Open')])
    recent = f'<section class="card pad col g8"><h2 class="d t2">Recent tickets</h2><div class="dv-recent col">{rows}</div></section>'
    ppl = ''.join(f'<div class="dv-p row g12" data-n="{n}" style="min-height: 56px; padding: 6px 0; border-top: 1px solid #2B2B2B"><span class="av" style="width: 36px; height: 36px; font-size: 14px">{n[0]}</span><span class="col grow"><span class="b">{n}</span><span class="sm mute">{r}</span></span>{x}</div>'
                  for n, r, x in [('TheBigOso#7777', 'Owner', ''), ('Jordan#0412', 'Developer, 3 tickets sent', '<button type="button" class="btn quiet s" data-act="rm">Remove</button>'), ('Alex#3301', 'Developer, 1 ticket sent', '<button type="button" class="btn quiet s" data-act="rm">Remove</button>')])
    friends = ''.join(f'<button type="button" class="chip" data-act="add" data-n="{n}">{n}</button>' for n in ['Sam#0088', 'Priya#2210', 'Marco#0519'])
    recent += (f'<section class="card pad col g8" onClick="{{{{ dvPpl }}}}"><div class="col g4"><h2 class="d t2">Who has developer status</h2><span class="sm mute">Friends you add can open this panel and send tickets and suggestions. The owner cannot be removed.</span></div>'
               f'<div class="dv-plist col">{ppl}</div><button type="button" class="btn sec s" data-act="open" aria-expanded="false">{ic("plus", 20)}Give developer status to a friend</button>'
               f'<div class="dv-friends pk-hide col g8"><span class="sm mute">Tap a friend to give them developer status.</span><div class="dv-friends-list row wrap g8">{friends}</div><span class="dv-nofriends pk-hide sm mute">All your friends already have developer status.</span></div></section>')
    if size == 'phone':
        body = topbar(size, 'Developer', back='Home') + f'<div class="dv col g16" data-next="77" style="padding: 0 16px">{only}{talk}{add}{recent}</div>'
        return page(size, 'Dev', 'Developer panel', body, 'Home', script=DVSCRIPT)
    body = topbar(size, 'Developer panel') + f'<div class="dv col g24" data-next="77">{only}' + f'<div class="row top g24"><div class="col g20 grow">{talk}</div><div class="col g20" style="width: {380 if size == "tablet" else 440}px; flex: none">{add}{recent}</div></div></div>'
    return page(size, 'Dev', f'Developer panel ({size})', body, 'Home', sub='Developer panel', script=DVSCRIPT)


def photocheck(size):
    def shot(lab, date, new=False):
        return (f'<div class="col g6 grow"><div class="ph col g6" style="aspect-ratio: 3 / 4; align-items: center; justify-content: center; {"border-color: #FF7A1A; color: #FFA35C" if new else ""}">'
                f'{ic("camera", 28)}<span class="sm">Your photo</span></div><span class="row between sm"><span class="b">{lab}</span><span class="mute">{date}</span></span></div>')
    poses = ''.join(f'<button type="button" class="chip{" on" if p == "Front" else ""}" aria-pressed="{"true" if p == "Front" else "false"}">{p}</button>' for p in ['Front', 'Side', 'Back', 'Flexed'])
    pair = f'<div class="row g12 top">{shot("Last time", "Oct 30")}{shot("Today", "Nov 30", True)}</div>'
    take = (f'<section class="card pad col g12"><div class="row g8"><h2 class="d t2 grow">Progress check</h2><span class="tag plain">{ic("lock", 14)}Private</span></div>'
            f'<span class="sm mute">Pose the same way as last time. An outline of your last photo helps you line up.</span><div class="row wrap g8">{poses}</div>{pair}'
            f'<button type="button" class="btn pri">{ic("camera", 20)}Take today\'s photo</button></section>')
    def area(n, what, tone):
        col = {'up': '#7BE08F', 'same': '#A6A6A6'}[tone]
        return (f'<div class="row g12" style="min-height: 52px; padding: 6px 0; border-top: 1px solid #2B2B2B"><span class="b" style="width: 92px; flex: none">{n}</span>'
                f'<span class="grow" style="color: {col}">{what}</span></div>')
    found = (f'<section class="card pad col g8"><div class="col g4"><h2 class="d t2">What changed in 31 days</h2><span class="sm mute">Body weight 200 lb, was 203 lb.</span></div>'
             f'<div class="col">{area("Shoulders", "Fuller, more muscle", "up")}{area("Chest", "More muscle on the upper chest", "up")}{area("Arms", "More toned, clearer line on the triceps", "up")}'
             f'{area("Waist", "Leaner", "up")}{area("Legs", "About the same", "same")}</div>'
             '<span class="note">This is an estimate from two photos, not a measurement. Same light, same pose and same distance make it more reliable.</span></section>')
    share = (f'<section class="card pad col g12"><h2 class="d t2">Who sees this</h2>'
             f'<label class="row between g12" style="min-height: 48px"><span class="col"><span class="b">Post this comparison to friends</span><span class="sm mute">Off: your photos stay just for you. On: friends see the two photos only. What changed stays private to you.</span></span><span class="sw" style="flex: none"></span></label>'
             f'<div class="row between g12" style="min-height: 48px; padding: 8px 12px; border-radius: 10px; background: #1C1C1C"><span class="col"><span class="b">Front comparison is posted to friends</span><span class="xs mute">Sample: this line shows only while a comparison for this pose is posted.</span></span><button type="button" class="btn quiet s" style="flex: none">Remove</button></div>'
             f'<div class="row wrap g8"><button type="button" class="btn quiet s" style="flex: 1 1 150px">See all my photos</button><button type="button" class="btn quiet s" style="flex: 1 1 150px">Delete today\'s photo</button></div></section>')
    prow = lambda d, w: (f'<div class="row g12" style="min-height: 56px; padding: 6px 0; border-top: 1px solid #2B2B2B"><span class="ph" style="width: 40px; height: 52px; flex: none; display: flex; align-items: center; justify-content: center">{ic("camera", 18)}</span>'
                         f'<span class="col grow"><span class="b">{d}</span><span class="xs mute">Front, {w}</span></span><button type="button" class="btn quiet s" style="flex: none">Delete</button></div>')
    allp = (f'<section class="card pad col g8"><h2 class="d t2">All my photos</h2><span class="sm mute">Sample: the list that See all my photos opens. Newest first.</span>'
            f'<div class="col">{prow("Nov 30", "200 lb")}{prow("Oct 30", "203 lb")}{prow("Sep 29", "205 lb")}</div>'
            f'<button type="button" class="btn quiet s" style="color: #FF8A80">Delete all my photos</button>'
            f'<span class="note">Delete all my photos asks first. It cannot be undone, and it takes down any posted comparison.</span></section>')
    if size == 'phone':
        body = topbar(size, 'Progress photos', back='Profile') + f'<div class="col g16" style="padding: 0 16px">{take}{found}{share}{allp}</div>'
        return page(size, 'Photos', 'Progress photos', body, 'Home')
    body = topbar(size, 'Progress photos', back='Profile') + f'<div class="row top g24"><div class="grow" style="max-width: 640px">{take}</div><div class="col g20 grow">{found}{share}{allp}</div></div>'
    return page(size, 'Photos', f'Progress photos ({size})', body, 'Home')


def home_scroll(size):
    src = home(size)
    return src

# ------------------------------------------------------------------ Search all exercises (opens from Pick exercises)
PK_ALL = [('cgpress', 'Close-grip dumbbell press', 'Chest, triceps', 'Chest', 's'), ('floorfly', 'Dumbbell floor fly', 'Chest', 'Chest', 's'),
          ('gorillarow', 'Dumbbell gorilla row', 'Back', 'Back', 's'),
          ('inclinehammer', 'Incline dumbbell hammer press', 'Chest, front delts, triceps', 'Chest', 'r'), ('pendlayrow', 'Pendlay row', 'Back', 'Back', 'r'),
          ('lateralraise', 'Dumbbell lateral raise', 'Shoulders', 'Shoulders', 'r'),
          ('cgpushup', 'Close-grip push-up', 'Triceps, chest, front delts', 'Arms', 'a'), ('crunch', 'Crunch (hands overhead)', 'Core', 'Core', 'a'),
          ('declinepushup', 'Decline push-up', 'Chest, triceps, front delts', 'Chest', 'a'), ('donkeykick', 'Donkey kick', 'Glutes', 'Glutes', 'a'),
          ('floorpress', 'Dumbbell floor press', 'Chest, triceps, front delts', 'Chest', 'a'), ('frenchpress', 'Dumbbell French press', 'Triceps', 'Arms', 'a'),
          ('ohp', 'Dumbbell overhead press', 'Shoulders, triceps', 'Shoulders', 'a'), ('frontsquat', 'Front squat', 'Quads, glutes', 'Legs', 'a'),
          ('lyingtwist', 'Lying twist', 'Core', 'Core', 'a'), ('plankjack', 'Plank jack', 'Core, shoulders', 'Core', 'a'),
          ('plyopushup', 'Plyo push-up', 'Chest, triceps, front delts', 'Chest', 'a'), ('seatedcurl', 'Seated dumbbell curl', 'Biceps', 'Arms', 'a'),
          ('singlefly', 'Single-arm dumbbell fly', 'Chest', 'Chest', 'a'), ('situp', 'Sit-up', 'Core', 'Core', 'a'),
          ('stifflegdl', 'Stiff-leg deadlift', 'Hamstrings, glutes', 'Legs', 'a')]

PKSCRIPT = """class Component extends DCLogic {
  renderVals() {
    const draw = (root) => {
      const q = (root.querySelector('.pk-q').value || '').trim().toLowerCase();
      const all = root.querySelector('.pk-area[data-a="All"]').classList.contains('on');
      const areas = [...root.querySelectorAll('.pk-area.on')].map((c) => c.getAttribute('data-a')).filter((a) => a !== 'All');
      let shown = 0;
      root.querySelectorAll('.pk-sec').forEach((sec) => {
        let n = 0;
        sec.querySelectorAll('.pkr').forEach((r) => {
          const ok = (all || areas.indexOf(r.getAttribute('data-a')) >= 0) && (!q || r.getAttribute('data-t').indexOf(q) >= 0);
          r.classList.toggle('pk-hide', !ok);
          if (ok) n += 1;
        });
        sec.classList.toggle('pk-hide', n === 0);
        shown += n;
      });
      root.querySelector('.pk-none').classList.toggle('pk-hide', shown > 0);
      root.querySelector('.pk-gtext').textContent = all ? 'All muscle groups' : (areas.length ? areas.join(', ') : 'No muscle group checked');
      const k = root.querySelectorAll('.pkr.pkd').length;
      root.querySelectorAll('.pk-n').forEach((el) => { el.textContent = String(k); });
    };
    const set = (c, v) => { c.classList.toggle('on', v); c.setAttribute('aria-checked', v ? 'true' : 'false'); };
    const pick = (r) => {
      const now = !r.classList.contains('pkd');
      r.classList.toggle('pkd', now);
      r.setAttribute('aria-pressed', now ? 'true' : 'false');
      draw(r.closest('.pk'));
    };
    return {
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      pkQ: (e) => { draw(e.currentTarget.closest('.pk')); },
      pkOpen: (e) => {
        const root = e.currentTarget.closest('.pk');
        const m = root.querySelector('.pk-menu');
        const open = m.classList.contains('pk-hide');
        m.classList.toggle('pk-hide', !open);
        e.currentTarget.setAttribute('aria-expanded', open ? 'true' : 'false');
      },
      pkArea: (e) => {
        const root = e.currentTarget.closest('.pk');
        const c = e.currentTarget;
        const now = !c.classList.contains('on');
        const rest = [...root.querySelectorAll('.pk-area')].filter((x) => x.getAttribute('data-a') !== 'All');
        const allBox = root.querySelector('.pk-area[data-a="All"]');
        if (c === allBox) { set(allBox, now); rest.forEach((x) => set(x, now)); }
        else { set(c, now); set(allBox, rest.every((x) => x.classList.contains('on'))); }
        draw(root);
      },
      pkTog: (e) => { pick(e.currentTarget); },
      pkKey: (e) => {
        if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        pick(e.currentTarget);
      },
      pkStar: (e) => {
        e.stopPropagation();
        const b = e.currentTarget, r = b.closest('.pkr'), root = r.closest('.pk');
        const now = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', now ? 'true' : 'false');
        b.setAttribute('aria-label', (now ? 'Unstar ' : 'Star ') + r.getAttribute('aria-label'));
        b.style.color = now ? 'var(--acc,#FF7A1A)' : '#8C8C8C';
        b.querySelector('svg').setAttribute('fill', now ? 'currentColor' : 'none');
        const g = r.getAttribute('data-g');
        const to = now ? 's' : (g === 'r' ? 'r' : 'a');
        const sec = root.querySelector('.pk-sec[data-s="' + to + '"]');
        const key = (x) => (to === 'a' ? x.getAttribute('data-n') : Number(x.getAttribute('data-i')));
        const next = to === 's' ? null : [...sec.querySelectorAll('.pkr')].find((x) => key(x) > key(r));
        sec.insertBefore(r, next || null);
        draw(root);
      }
    };
  }
}"""


def picker_panel(size):
    def row(i, k, n, m, a, g):
        on = k in PICKED
        st = star(g == 's', n).replace('class="ib clear"', 'class="ib clear pk-st" onClick="{{ pkStar }}"')
        cut = 'display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis'
        return (f'<div role="button" tabindex="0" class="pkr{" pkd" if on else ""}{"" if a in ("Chest", "Back", "Shoulders", "Arms") else " pk-hide"}" aria-pressed="{"true" if on else "false"}" aria-label="{n}" data-a="{a}" data-g="{g}" data-i="{i}" data-n="{n.lower()}" data-t="{(n + " " + m).lower()}" onClick="{{{{ pkTog }}}}" onKeyDown="{{{{ pkKey }}}}">'
                f'{img(k, "", "thumb", "width: 64px; height: 48px; flex: none")}<span class="col grow"><span class="b" title="{n}" style="{cut}">{n}</span><span class="sm mute" style="{cut}">{m}</span></span>'
                f'<span class="row g4" style="flex: none">{st}<span class="row" style="width: 28px; height: 28px; justify-content: center; flex: none"><span class="pk-ck">{ic("check", 18, 2.6)}</span><span class="pk-go">{ic("plus", 20)}</span></span></span></div>')
    today = ('Chest', 'Back', 'Shoulders', 'Arms')
    def box(a):
        on = a in today
        lab = 'All muscle groups' if a == 'All' else a + (' <span class="xs mute">· picked for today</span>' if on else '')
        return (f'<button type="button" role="checkbox" aria-checked="{"true" if on else "false"}" class="pk-area row g12{" on" if on else ""}" data-a="{a}" onClick="{{{{ pkArea }}}}">'
                f'<span class="pk-box">{ic("check", 16, 2.8)}</span><span class="b">{lab}</span></button>')
    menu = ''.join(box(a) for a in ['All', 'Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core'])
    areas = (f'<div class="col g4" style="flex: none; position: relative"><span class="xs mute">Muscle groups</span>'
             f'<button type="button" class="sel pk-dd row between g8" aria-haspopup="true" aria-expanded="false" onClick="{{{{ pkOpen }}}}" style="text-align: left; width: 100%">'
             f'<span class="pk-gtext" style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{", ".join(today)}</span></button>'
             f'<div class="pk-menu pk-hide col">{menu}</div></div>')
    sec = lambda lab, t: f'<div class="pk-sec col g8" data-s="{t}"><span class="lbl">{lab}</span>' + ''.join(row(i, k, n, m, a, g) for i, (k, n, m, a, g) in enumerate(PK_ALL) if g == t) + '</div>'
    lists = sec('Starred', 's') + sec('Recent', 'r') + sec('All 2,871 exercises, A to Z', 'a')
    back = href('Group', size)
    q = (f'<label class="row g8 inp"><span style="color: #A6A6A6; display: flex">{ic("search", 20)}</span><span style="position: absolute; left: -9999px">Search all 2,871 exercises</span>'
         f'<input type="search" class="pk-q" placeholder="Search all 2,871 exercises" onInput="{{{{ pkQ }}}}" style="flex: 1; min-width: 0; background: transparent; border: 0; outline: 0; color: #FFFFFF; height: 100%"></label>')
    return (f'<div class="row between g12" style="flex: none"><h2 class="d t1">Search all exercises</h2><a href="{back}" class="ib" aria-label="Close and go back to Pick exercises">{ic("close", 22)}</a></div>'
            f'<div style="flex: none">{q}</div>{areas}'
            f'<div class="col g16" style="flex: 1; min-height: 0; overflow-y: auto; padding-bottom: 12px">{lists}'
            f'<p class="pk-none pk-hide sm mute" style="padding: 12px 4px">No exercise matches. Try another word or muscle group.</p>'
            f'<span class="note">This mockup lists 21 sample exercises. The real app lists the whole library. The muscle groups you picked for today start checked; check All to see everything. Tap a star to keep that exercise under Starred; this does not pick it.</span></div>'
            f'<div class="col g8" style="flex: none; padding: 10px; margin-bottom: 12px; border-radius: 16px; background: rgba(20,20,20,.96); border: 1px solid rgba(255,122,26,.55)">'
            f'<span class="b row g6" role="status" style="color: #FFA35C">{ic("check", 18, 2.8)}<span><span class="pk-n">{len(PICKED)}</span> picked for today. Tap an exercise to add or remove it.</span></span>'
            f'<a href="{back}" class="btn pri">Done, back to my picks{ic("next", 20, 2.4)}</a></div>')


def picker(size):
    if size == 'phone':
        under = f'<header class="row g12" style="padding: 12px 16px 0"><h1 class="d t1 grow">Pick exercises</h1></header>'
        ov = (f'<div class="scrim"></div><div role="dialog" aria-modal="true" aria-label="Search all exercises" class="pk col g16 noshrink" '
              f'style="position: absolute; left: 0; right: 0; bottom: 0; height: 780px; padding: 10px 16px 0; background: #121212; border: 1px solid #3D3D3D; border-bottom: 0; border-radius: 22px 22px 0 0; overflow: hidden; box-shadow: 0 -24px 80px rgba(0,0,0,.8)">'
              f'<span aria-hidden="true" style="align-self: center; width: 44px; height: 5px; border-radius: 3px; background: #5A5A5A; flex: none"></span>{picker_panel(size)}</div>')
        return page(size, 'Picker', 'Search all exercises', f'<div style="height: 760px; overflow: hidden" class="col g20">{under}</div>', nav=False, overlay=ov, min_h=844, script=PKSCRIPT)
    under = f'<header class="row g16" style="height: 52px"><h1 class="d grow" style="font-size: 40px">Pick exercises</h1></header>'
    left = 96 if size == 'tablet' else 256
    w = 760
    hgt = {'tablet': 660, 'desktop': 780}[size]
    ov = (f'<div class="scrim"></div><div role="dialog" aria-modal="true" aria-label="Search all exercises" class="pk card col g16" '
          f'style="position: absolute; top: 60px; left: {left + (SIZE[size] - left - w) // 2}px; width: {w}px; height: {hgt}px; padding: 28px 28px 16px; background: #121212; box-shadow: 0 24px 80px rgba(0,0,0,.8)">{picker_panel(size)}</div>')
    return page(size, 'Picker', f'Search all exercises ({size})', under, 'Group', overlay=ov, script=PKSCRIPT)

# ------------------------------------------------------------------ Options: plus/minus for weight and reps
def _sets_head(n=5, gear=False):
    dfgear, dfbox = df_parts() if gear else ('<span class="tag hl">Muscle size</span>', '')
    return (f'<div class="row between g8"><h2 class="d t2">Sets and reps</h2>{dfgear}</div>{dfbox}'
            f'<div class="row between g8"><span class="sm mute">These are the sets you set up when you picked your exercises. Change any of them here too.</span>'
            f'<div class="row g8"><button type="button" class="ib" aria-label="One fewer set" data-d="-1" onClick="{{{{ setsN }}}}">{ic("minus", 20)}</button><span class="st-count d t2" role="status" style="min-width: 62px; text-align: center">{n} sets</span>'
            f'<button type="button" class="ib" aria-label="One more set" data-d="1" onClick="{{{{ setsN }}}}">{ic("plus", 20)}</button></div></div>')


def _stepper(label, val, n, big=48):
    return (f'<div class="col g4 grow"><span class="lbl" style="text-align: center">{label}</span><div class="row g6">'
            f'<button type="button" class="ib" aria-label="Less {label.lower()} for set {n}" style="width: {big}px; height: {big}px">{ic("minus", 22, 2.4)}</button>'
            f'<label class="grow"><span style="position: absolute; left: -9999px">{label} for set {n}</span><input class="inp d" inputmode="decimal" defaultValue="{val}" style="text-align: center; font-size: 26px; padding: 0 2px; height: {big}px"></label>'
            f'<button type="button" class="ib" aria-label="More {label.lower()} for set {n}" style="width: {big}px; height: {big}px">{ic("plus", 22, 2.4)}</button></div></div>')


def _check(n, done):
    return f'<button type="button" class="chk{" on" if done else ""}" aria-pressed="{"true" if done else "false"}" aria-label="Set {n} done">{ic("check", 22, 2.6)}</button>'


def sets_option(v):
    rows = ''
    for i, (last, w, r, done) in enumerate(SETS):
        n = i + 1
        if v == 'A':
            if n == 3:
                rows += (f'<div class="col g12" style="padding: 12px; border-radius: 12px; border: 2px solid #FF7A1A; background: rgba(255,122,26,.1)">'
                         f'<div class="row between"><span class="d t2">Set 3</span><span class="sm mute">Last time {last}</span></div>'
                         f'<div class="row g12">{_stepper("Weight (lb)", w, n)}{_stepper("Reps", r, n)}</div>'
                         f'<button type="button" class="btn pri">{ic("check", 22, 2.6)}Set 3 done</button></div>')
            else:
                rows += (f'<button type="button" class="row g12" style="min-height: 56px; padding: 6px 10px; border-radius: 12px; border: 1px solid #2B2B2B; background: #1C1C1C; text-align: left">'
                         f'<span class="d t2" style="width: 24px; text-align: center">{n}</span><span class="col grow"><span class="d t2">{w} lb × {r}</span><span class="xs mute">Last time {last}</span></span>'
                         f'<span class="chk{" on" if done else ""}" style="width: 36px; height: 36px">{ic("check", 20, 2.6)}</span></button>')
        elif v == 'B':
            def fld(lab, val):
                return (f'<div class="row grow" style="height: 52px; border-radius: 10px; border: 1px solid #2B2B2B; background: #1C1C1C; overflow: hidden">'
                        f'<label class="grow"><span style="position: absolute; left: -9999px">{lab} for set {n}</span><input class="d" inputmode="decimal" defaultValue="{val}" style="width: 100%; height: 50px; background: transparent; border: 0; color: #FFFFFF; text-align: center; font-size: 24px; padding: 0"></label>'
                        f'<span class="col" style="width: 30px; height: 100%; border-left: 1px solid #2B2B2B"><button type="button" aria-label="More {lab.lower()} for set {n}" style="flex: 1; border: 0; background: #262626; display: flex; align-items: center; justify-content: center; border-bottom: 1px solid #2B2B2B">{ic("up", 16, 2.6)}</button>'
                        f'<button type="button" aria-label="Less {lab.lower()} for set {n}" style="flex: 1; border: 0; background: #262626; display: flex; align-items: center; justify-content: center">{ic("chev", 16, 2.6)}</button></span></div>')
            cur = ' style="background: rgba(255,122,26,.1)"' if n == 3 else ''
            rows += (f'<div class="row g8"{cur}><span class="d t2" style="width: 26px; text-align: center">{n}</span><span class="sm mute" style="width: 58px">{last}</span>'
                     f'{fld("Weight", w)}{fld("Reps", r)}{_check(n, done)}</div>')
        else:
            cur = 'border: 2px solid #FF7A1A; background: rgba(255,122,26,.1)' if n == 3 else 'border: 1px solid #2B2B2B; background: #1C1C1C'
            rows += (f'<div class="col g8" style="padding: 10px; border-radius: 12px; {cur}"><div class="row g8"><span class="d t2 grow">Set {n}</span><span class="sm mute">Last time {last}</span>{_check(n, done)}</div>'
                     f'<div class="row g8">{_stepper("Weight (lb)", w, n, 44)}{_stepper("Reps", r, n, 44)}</div></div>')
    head = {'A': 'Option A: tap a set to open it', 'B': 'Option B: small arrows in every box', 'C': 'Option C: plus and minus on every set'}[v]
    why = {'A': 'Only the set you are on opens up, with big plus and minus buttons. The other sets stay one line each. Tap any set to open that one.',
           'B': 'Keeps today\'s table. Each box gets a small up and down arrow. Everything is visible at once, but the arrows are small to hit mid-workout.',
           'C': 'Every set shows its plus and minus buttons all the time. Nothing to open, but the list is about twice as tall.'}[v]
    colhead = ('<div class="row g8 xs mute b"><span style="width: 26px; text-align: center">Set</span><span style="width: 58px">Last time</span><span class="grow" style="text-align: center">Weight (lb)</span>'
               '<span class="grow" style="text-align: center">Reps</span><span style="width: 44px; text-align: center">Done</span></div>') if v == 'B' else ''
    body = (f'<div class="col g16" style="padding: 20px 16px 24px"><div class="col g6"><h1 class="d t2">{head}</h1><p class="sm mute">{why}</p></div>'
            f'<section class="card pad col g12" style="border-color: #6B3A12">{_sets_head()}{colhead}<div class="col g8">{rows}</div>'
            f'<span class="note">Plus and minus change weight by 5 lb and reps by 1. You can still tap a number to type it.</span></section></div>')
    return page('phone', 'SetsOption' + v, head, body, nav=False, min_h=200)

# ------------------------------------------------------------------ Leaderboard weight class picker (the open drop-down)
WCSCRIPT = """class Component extends DCLogic {
  componentDidMount() {
    try {
      document.querySelectorAll('.wcp').forEach((root) => {
        const l = root.querySelector('.wc-list'); const r = root.querySelector('.wcr[data-w="180"]');
        if (l && r) l.scrollTop = r.offsetTop - l.offsetTop;
      });
    } catch (err) { /* opening position only */ }
  }
  renderVals() {
    const draw = (root) => {
      const on = [...root.querySelectorAll('.wcr.on')].map((r) => r.getAttribute('data-w'));
      const all = root.querySelectorAll('.wcr').length;
      const txt = on.length === 0 ? 'No class ticked: everyone, all weights' : (on.length === all ? 'All ' + all + ' classes ticked' : on.length + (on.length === 1 ? ' class ticked: ' : ' classes ticked: ') + (on.length <= 4 ? on.join(', ') + ' lb' : on.slice(0, 3).join(', ') + ' lb and ' + (on.length - 3) + ' more'));
      root.querySelector('.wc-sum').textContent = txt;
      root.querySelector('.wc-go').textContent = on.length === 0 ? 'Confirm: show everyone' : (on.length === 1 ? 'Confirm: show 1 class' : 'Confirm: show ' + on.length + ' classes');
    };
    const set = (r, v) => { r.classList.toggle('on', v); r.querySelector('.wc-tick').setAttribute('aria-checked', v ? 'true' : 'false'); };
    return {
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      wcTog: (e) => { const r = e.currentTarget.closest('.wcr'); set(r, !r.classList.contains('on')); draw(r.closest('.wcp')); },
      wcStar: (e) => { const b = e.currentTarget; const v = !b.classList.contains('st'); b.classList.toggle('st', v); b.setAttribute('aria-pressed', v ? 'true' : 'false'); },
      wcAll: (e) => { const root = e.currentTarget.closest('.wcp'); root.querySelectorAll('.wcr').forEach((r) => set(r, true)); draw(root); },
      wcClear: (e) => { const root = e.currentTarget.closest('.wcp'); root.querySelectorAll('.wcr').forEach((r) => set(r, false)); draw(root); }
    };
  }
}"""


def wc_panel(size):
    back = href('Board', size)
    def row(w):
        on, mine = w in (190, 200, 210), w == 200
        rng = '100 lb and under' if w == 100 else ('491 lb and over' if w == 500 else f'{w - 9} to {w} lb')
        return (f'<div class="wcr row g8{" on" if on else ""}" data-w="{w}">'
                f'<button type="button" role="checkbox" aria-checked="{"true" if on else "false"}" aria-label="Show the {w} lb class" class="wc-tick row g12 grow" onClick="{{{{ wcTog }}}}" style="border: 0; background: transparent; color: inherit; font: inherit; text-align: left; min-height: 48px; padding: 0; cursor: pointer">'
                f'<span class="pk-box" style="width: 28px; height: 28px; border-radius: 7px">{ic("check", 18, 2.8)}</span>'
                f'<span class="col grow"><span class="b">{w} lb class{" (yours)" if mine else ""}</span><span class="sm mute">{rng}</span></span></button>'
                f'<button type="button" class="wc-star ib clear{" st" if on else ""}" aria-pressed="{"true" if on else "false"}" aria-label="Star the {w} lb class" onClick="{{{{ wcStar }}}}">{ic("star", 22, 1.9)}</button></div>')
    rows = ''.join(row(w) for w in range(100, 501, 10))
    return (f'<div class="row between g12" style="flex: none"><h2 class="d t1">Weight class</h2><a href="{back}" class="ib" aria-label="Close and go back to the leaderboard">{ic("close", 22)}</a></div>'
            f'<div class="row g8" style="flex: none"><button type="button" class="btn quiet s grow" onClick="{{{{ wcAll }}}}">{ic("check", 18, 2.4)}Select all</button>'
            f'<button type="button" class="btn quiet s grow" onClick="{{{{ wcClear }}}}">{ic("close", 18, 2.4)}Clear weight class</button></div>'
            f'<span class="sm mute" style="flex: none">Tick one class, several, or all of them. Clear weight class shows everyone. Star the classes you care about. Opens at your class; scroll up to 100 lb or down to 500 lb.</span>'
            f'<div class="wc-list col g8" style="flex: 1; min-height: 0; overflow-y: auto; padding-bottom: 12px; position: relative"><span class="lbl">All classes, 100 lb to 500 lb</span>{rows}</div>'
            f'<div class="col g8" style="flex: none; padding: 10px; margin-bottom: 12px; border-radius: 16px; background: rgba(20,20,20,.96); border: 1px solid rgba(255,122,26,.55)">'
            f'<span class="b row g6" role="status" style="color: #FFA35C">{ic("check", 18, 2.8)}<span class="wc-sum">3 classes ticked: 190, 200, 210 lb</span></span>'
            f'<a href="{back}" class="btn pri"><span class="wc-go">Confirm: show 3 classes</span>{ic("next", 20, 2.4)}</a></div>')


def weightclass(size):
    if size == 'phone':
        under = '<header class="row g12" style="padding: 12px 16px 0"><h1 class="d t1 grow">Leaderboard</h1></header>'
        ov = (f'<div class="scrim"></div><div role="dialog" aria-modal="true" aria-label="Weight class" class="wcp col g12 noshrink" '
              f'style="position: absolute; left: 0; right: 0; bottom: 0; height: 780px; padding: 10px 16px 0; background: #121212; border: 1px solid #3D3D3D; border-bottom: 0; border-radius: 22px 22px 0 0; overflow: hidden; box-shadow: 0 -24px 80px rgba(0,0,0,.8)">'
              f'<span aria-hidden="true" style="align-self: center; width: 44px; height: 5px; border-radius: 3px; background: #5A5A5A; flex: none"></span>{wc_panel(size)}</div>')
        return page(size, 'WeightClass', 'Weight class', f'<div style="height: 760px; overflow: hidden" class="col g20">{under}</div>', nav=False, overlay=ov, min_h=844, script=WCSCRIPT)
    under = '<header class="row g16" style="height: 52px"><h1 class="d grow" style="font-size: 40px">Leaderboard</h1></header>'
    left = 96 if size == 'tablet' else 256
    w = 720
    hgt = {'tablet': 660, 'desktop': 780}[size]
    ov = (f'<div class="scrim"></div><div role="dialog" aria-modal="true" aria-label="Weight class" class="wcp card col g12" '
          f'style="position: absolute; top: 60px; left: {left + (SIZE[size] - left - w) // 2}px; width: {w}px; height: {hgt}px; padding: 28px 28px 16px; background: #121212; box-shadow: 0 24px 80px rgba(0,0,0,.8)">{wc_panel(size)}</div>')
    return page(size, 'WeightClass', f'Weight class ({size})', under, 'Board', overlay=ov, script=WCSCRIPT)

# ------------------------------------------------------------------ Ads and the paid plan
def ad_banner(size):
    return (f'<aside aria-label="Advertisement" class="row g12" style="min-height: 64px; padding: 8px 12px; border-radius: 10px; border: 1px dashed #5A5A5A; background: #161616">'
            f'<span class="tag plain">Ad</span><span class="grow sm mute">[Banner ad. Free plan only.]</span>'
            f'<a href="{href("Paywall", size)}" class="sm b" style="color: #FF7A1A; white-space: nowrap">Remove ads</a></aside>')


ADSCRIPT = """class Component extends DCLogic {
  adStart(root) {
    if (!root) return;
    if (root.__adT) clearInterval(root.__adT);
    const N = 12; let left = N;
    const draw = () => {
      root.querySelector('.ad-n').textContent = String(left);
      root.querySelector('.ad-top').textContent = left > 0 ? 'Home opens in 0:' + String(left).padStart(2, '0') : 'The ad is over';
      root.querySelector('.ad-bar').style.width = (100 * (N - left) / N) + '%';
      root.querySelector('.ad-run').style.display = left > 0 ? 'flex' : 'none';
      root.querySelector('.ad-done').style.display = left > 0 ? 'none' : 'flex';
    };
    draw();
    root.__adT = setInterval(() => { left -= 1; if (left <= 0) { left = 0; clearInterval(root.__adT); root.__adT = null; } draw(); }, 1000);
  }
  adBoot() {
    if (this.__booted) return; this.__booted = true;
    setTimeout(() => { document.querySelectorAll('.adc').forEach((r) => { if (!r.__adSeen) { r.__adSeen = true; this.adStart(r); } }); }, 300);
  }
  componentDidMount() { this.adBoot(); }
  renderVals() {
    this.adBoot();
    return {
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      adAgain: (e) => this.adStart(e.currentTarget.closest('.adc'))
    };
  }
}"""


def advideo(size):
    w = {'phone': 358, 'tablet': 720, 'desktop': 880}[size]
    inner = f"""<div class="adc col g16" style="width: {w}px; max-width: 100%">
<div class="row between g12"><span class="tag plain">Ad</span><span class="ad-top sm mute">Home opens in 0:12</span></div>
<div class="ph" style="aspect-ratio: {"9 / 12" if size == "phone" else "16 / 9"}; border-style: solid; border-color: #2B2B2B; background: #1B1F27; flex-direction: column; gap: 10px; text-align: center; padding: 16px">
<span class="b" style="font-size: 20px; color: #FFFFFF">This would be an ad</span>
<span class="ad-n d hl" aria-live="polite" style="width: 132px; height: 132px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 76px; line-height: 1">12</span>
<span class="sm mute">seconds left</span></div>
<div style="height: 6px; border-radius: 3px; background: #2B2B2B; overflow: hidden"><div class="ad-bar hl" style="height: 100%; width: 0%; border-radius: 3px; transition: width 1s linear"></div></div>
<div class="ad-run col g8"><div class="row wrap g8"><a href="{href('Home', size)}" class="btn quiet s grow" style="border: 1px dashed #5A5A5A">Skip (test only)</a><a href="{href('Paywall', size)}" class="btn pri s grow">Go Pro, no ads</a></div>
<span class="xs mute" style="text-align: center">The Skip button is here for testing only. It is removed before the app goes live.</span></div>
<div class="ad-done col g8" style="display: none"><a href="{href('Home', size)}" class="btn pri">Continue to Home{ic('next', 20, 2.4)}</a>
<div class="row wrap g8"><button type="button" class="btn quiet s grow" onClick="{{{{ adAgain }}}}">Play the countdown again</button><a href="{href('Paywall', size)}" class="btn quiet s grow">Go Pro, no ads</a></div>
<span class="xs mute" style="text-align: center">In the real app, Home opens by itself when the ad ends.</span></div>
<div class="card pad col g6"><span class="b">Why am I seeing this?</span><span class="sm mute">On the free plan, one short video plays right after you sign in, once a day. After that there are no more videos until tomorrow, and it never plays in the middle of a workout. Go Pro and it is gone for good.</span></div></div>"""
    body = f'<div class="col" style="align-items: center; justify-content: center; padding: {"24px 16px 32px" if size == "phone" else "48px 32px"}; min-height: {844 if size == "phone" else (768 if size == "tablet" else 900)}px">{inner}</div>'
    return page(size, 'AdVideo', f'Free plan video ad, once a day after sign-in ({size})', body, nav=False, script=ADSCRIPT)


PAYSCRIPT = """class Component extends DCLogic {
  renderVals() {
    return {
      accent: this.props.accent ?? '#FF7A1A',
      onAccent: this.props.onAccent ?? '#FFFFFF',
      payRestore: (e) => {
        const m = e.currentTarget.parentElement.querySelector('.pay-msg');
        if (!m) return;
        m.textContent = 'Sample: no earlier Pro purchase was found on this account, so nothing changed and nothing was charged. In the app, a Pro plan already paid for in the App Store or Google Play turns Pro back on with no second charge.';
        m.style.display = 'block';
      },
      payNote: (e) => { const b = e.currentTarget, m = b.parentElement.querySelector('.pay-note'); if (!m) return; m.textContent = b.getAttribute('data-m'); m.style.display = 'block'; }
    };
  }
}"""


def paywall(size):
    def li(txt, ok=True):
        mark = (f'<span style="display: flex; color: #FF7A1A">{ic("check", 20, 2.6)}</span>' if ok else f'<span style="display: flex; color: #8C8C8C">{ic("lock", 20)}</span>')
        return f'<li class="row top g12">{mark}<span class="grow">{txt}</span></li>'
    free = ''.join(li(x) for x in ['Every muscle group and all 2,871 exercises, with the 3D animations', 'Build your own workouts and save them', 'How many sets and reps to do, from your goal and style', 'Log your sets, with plus and minus for weight and reps'])
    free += li('Banner ads while you scroll, and one video a day right after you sign in', False)
    pro = ''.join(li(x) for x in ['Everything in Free, with no ads at all', 'Stats: progress charts, overall weight score, week to year views', 'Leaderboards: friends, world, by exercise and weight class', 'Progress photo comparison: put two of your photos side by side', 'Profile picture: upload your own', 'Custom username number: pick the number after your name', 'AI coach: ask about your training any time'])
    cards = (f'<section class="card pad20 col g16 grow"><div class="col g4"><h2 class="d t1">Free</h2><span class="mute">$0, with ads</span></div><ul class="col g12" style="list-style: none; margin: 0; padding: 0">{free}</ul>'
             f'<a href="{href("Home", size)}" class="btn sec">Stay on Free</a></section>'
             f'<section class="card pad20 col g16 grow" style="border: 2px solid #FF7A1A"><div class="row between g8"><div class="col g4"><h2 class="d t1">Pro</h2><span class="mute">Choose your subscription below</span></div><span class="tag hl">No ads</span></div>'
             f'<ul class="col g12" style="list-style: none; margin: 0; padding: 0">{pro}</ul><fieldset class="col g8" style="border: 0; margin: 0; padding: 0"><legend class="lbl" style="padding: 0 0 8px">Choose your subscription</legend>'
             f'<label class="plan"><input type="radio" name="plan" value="year"><span class="col grow"><span class="b">Yearly</span><span class="sm mute">$100 a year, billed once a year</span></span><span class="tag hl" style="flex: none; white-space: nowrap">Two months free</span></label>'
             f'<label class="plan"><input type="radio" name="plan" value="month" checked><span class="col grow"><span class="b">Monthly</span><span class="sm mute">$10 a month, billed every month</span></span></label></fieldset>'
             f'<a href="{href("Home", size)}" class="btn pri">Go Pro with this plan</a>'
             f'<button type="button" class="sm b" onClick="{{{{ payRestore }}}}" style="align-self: center; min-height: 44px; padding: 0 12px; border: 0; background: none; color: #FF7A1A; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; font-family: inherit">Restore purchases</button>'
             f'<span class="pay-msg sm b" role="status" style="display: none; padding: 8px 12px; border-radius: 10px; background: rgba(255,122,26,.12); color: #FFA35C"></span>'
             f'<span class="note">Cancel anytime. Paid through the App Store, Google Play or the web.</span></section>')
    lock = (f'<section class="card pad col g12"><h2 class="d t2">What a locked screen looks like on Free</h2><div class="row g12" style="padding: 14px; border-radius: 12px; background: #1C1C1C">'
            f'<span class="ib" style="background: #2B2B2B">{ic("lock", 22)}</span><span class="col grow"><span class="b">Unlock with Pro to see the Leaderboard</span><span class="sm mute">Go Pro to see how you rank against friends and the world.</span></span>'
            f'<a href="{href("Paywall", size)}" class="btn pri s" style="flex: none">Go Pro</a></div><span class="note">Stats and Leaderboards show this in place of their charts and rankings. The tabs themselves stay where they are.</span></section>')
    lay = f'<div class="row g24" style="align-items: stretch">{cards}</div>' if size != 'phone' else f'<div class="col g16">{cards}</div>'
    proview = (f'<section class="card pad col g12" aria-label="What a Pro user sees on this page"><h2 class="d t2">What a Pro user sees on this page</h2>'
               f'<div class="col g8" style="padding: 14px; border-radius: 12px; background: #1C1C1C"><span class="b">You are on Pro Monthly</span><span class="sm mute">$10 a month. Renews on 3 January.</span>'
               f'<button type="button" class="btn sec s" data-m="This opens the App Store, Google Play or web billing, where the plan is changed. The app never handles the money itself." onClick="{{{{ payNote }}}}">Switch to Yearly</button>'
               f'<span class="pay-note sm b" role="status" style="display: none; color: #FFA35C"></span></div>'
               f'<div class="col g4" style="padding: 14px; border-radius: 12px; background: #1C1C1C"><span class="b">If the plan was cancelled</span><span class="sm" style="color: #FFA35C">Pro ends on 14 January. 9 days left.</span><span class="sm mute">This line shows the whole time until Pro ends.</span></div>'
               f'<span class="note">A Pro user sees their plan here in place of the buy buttons. On Yearly the button reads Switch to Monthly.</span></section>')
    head = '<p class="mute" style="max-width: 44em">The app is free to use. Pro removes the ads and unlocks stats, leaderboards, progress photo comparison, a profile picture, a custom username number and the AI coach.</p>'
    if size == 'phone':
        body = topbar(size, 'Go Pro', back='Home') + f'<div class="col g20" style="padding: 0 16px">{head}{lay}{proview}{lock}</div>'
        return page(size, 'Paywall', 'Go Pro', body, 'Home', resume=False, script=PAYSCRIPT)
    body = topbar(size, 'Go Pro', back='Home') + head + lay + proview + lock
    return page(size, 'Paywall', f'Go Pro ({size})', body, 'Home', resume=False, script=PAYSCRIPT)


SCREENS = [('Main', main), ('ProfileName', profile_name), ('Home', home), ('Group', group), ('Player', player), ('Routine', routine),
           ('Stats', stats), ('Menu', menu), ('Social', social), ('Board', leaderboard), ('Coach', coach), ('Profile', profile), ('Consent', consent), ('Picker', picker), ('WeightClass', weightclass), ('AdVideo', advideo), ('Paywall', paywall), ('Dev', dev), ('Photos', photocheck)]
