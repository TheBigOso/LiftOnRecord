// Smith Banded Full Squat:
// a full-depth back squat in a Smith machine with a resistance band on each end of the
// bar, anchored low on the machine's base, so the band tension rises as the bar goes up. High-bar position (bar on the
// upper traps just below C7, hands 80 cm apart, elbows down), feet a little wider than the hips, toes out, both feet
// planted; 2 s down to a full squat (hip joints below the knees), short pause, drive up the rails. Built from the free-bar
// full squat (author-barbell-full-squat.js) turned into a Smith move: the rail line is fitted to the bar seat path and every
// key is shifted fore-aft on the planted feet so the bar sits on it (gear-g3lower smithify, mode 'root'). Each band is a
// one-hand band prop on its hand whose end is moved out along the bar to just inside the rails (as in
// author-barbell-banded-bench-press.js), anchored on the floor frame under it. Bilateral. Family build/families/b8-29.js.
const L = require('./lib');
const { V, Q, R, rig, r1 } = L;
const F = require('./families/b8-29');
const EQ = require('./families/equip');
const meta = F.meta('smith-squat', {
  id: 'smith-banded-full-squat', name: 'Smith Banded Full Squat', url: '',
  aliases: ['Banded Smith machine squat', 'Smith squat with bands', 'Smith full squat with resistance bands'],
  exercise: { equipment: ['Smith machine', 'Resistance bands (one on each end of the bar, anchored low)'] },
  cues: [
    'Loop a band over each end of the bar and anchor it low on the machine frame. Bar on the upper traps, hands just outside the shoulders, feet a little wider than the hips, toes turned out; turn the bar off the pegs.',
    'Big breath, brace, then sit straight down between the heels, knees out over the toes, chest tall; the bands slacken as you go down.',
    'Hip crease below the knees, heels flat, back flat; no bounce at the bottom.',
    'Drive the bar straight up the rails and keep pushing hard as the bands tighten near the top. Breathe out past the hardest part.',
    'Stand tall with straight hips and knees, new breath and brace. After the last rep, turn the bar back onto the pegs.',
  ],
  mistakes: [['Slowing down or stopping short as the bands tighten', 'Keep driving all the way to straight hips and knees; pick a lighter band.'], ['Knees caving in on the way up', 'Push the knees out over the toes.'], ['Heels lifting at the bottom', 'Feet a little further forward, or squat only as deep as the heels stay down.'], ['Rounding the lower back at the bottom', 'Stop just above the depth where the pelvis tucks under; brace harder.'], ['Bands anchored unevenly', 'Anchor both at the same point on each side so the bar is pulled down evenly.']],
  timeline: require('./meta/barbell-full-squat.json').timeline, activation: require('./meta/barbell-full-squat.json').activation, checks: require('./meta/barbell-full-squat.json').checks,
});
meta.exercise.safety.cautions.splice(3, 0, 'Check that the bands are anchored securely and free of nicks before loading; never let a band slip off the bar.');
meta.exercise.kinematics.splice(4, 0, { measure: 'Band', setup: '', peak: '', norm: 'Band tension rises as the bar goes up (accommodating resistance, common coaching)', sources: [] });
require('fs').writeFileSync(require('path').join(__dirname, 'meta/smith-banded-full-squat.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
const GW = 80, BAND_Z = 57, OUT = BAND_Z - GW / 2, BAR_OFF = [4.2, 2.6, OUT];
const base = F.read('barbell-full-squat'), INC = +(process.env.INC ?? -8);
const c0 = EQ.barAt(L.fk(R.buildTimeline(base).pose(0), base.contacts), 'bar').c;
F.smithFrom('smith-banded-full-squat', base, {
  mode: 'root', incline: INC, x: r1(c0[0] - Math.tan(INC * R.DEG) * c0[1]),
  edit: (ex, r) => {
    const x = r.sm.x, band = (s) => ({ id: `band_${s}`, kind: 'band', color: '#d9534f', attach: { joint: `wrist_${s}`, grip: 'bar', offset: BAR_OFF }, anchor: [r1(x + 0), 3, s === 'r' ? BAND_Z : -BAND_Z] });
    ex.props.push(band('r'), band('l'));
    // band end on the rig: the hand frame point BAR_OFF (OUT cm along the bar from the grip point); checked on the bar
    const tl = R.buildTimeline(ex); let worst = 0, clear = { d: 1e9 }, len = [1e9, -1e9];
    for (let i = 0; i <= 200; i++) {
      const W = R.evalPose(rig, tl.pose((i / 200) * ex.timeline.duration), ex.contacts), b = EQ.barAt(W, 'bar');
      for (const s of ['r', 'l']) {
        const end = V.add(EQ.gripPoint(W, s, 'bar').p, V.scale(b.ax, (s === 'r' ? 1 : -1) * OUT)), want = V.add(b.c, [0, 0, s === 'r' ? BAND_Z : -BAND_Z]);
        worst = Math.max(worst, V.len(V.sub(end, want)));
        const anc = ex.props.find((p) => p.id === `band_${s}`).anchor, c = EQ.lineClear(W, anc, end, 0.6, { skip: /^$/ });
        if (c.d < clear.d) clear = { d: +c.d.toFixed(2), id: c.id }; const l = V.len(V.sub(end, anc)); len = [Math.min(len[0], l), Math.max(len[1], l)];
      }
    }
    const k = ex.exercise.kinematics.find((q) => q.measure === 'Band'); k.setup = `One band per side from the bar ${BAND_Z} cm out from the centre to the base frame`; k.peak = `Stretched from ${r1(len[0])} cm at the bottom to ${r1(len[1])} cm at the top`;
    console.log(`  band end off the bar point by <= ${worst.toFixed(2)} cm, band clearance ${JSON.stringify(clear)}`);
    if (worst > 2 || clear.d < 0.3) { console.error('FAIL: band end off the bar or band through the body'); process.exitCode = 1; }
  },
});
