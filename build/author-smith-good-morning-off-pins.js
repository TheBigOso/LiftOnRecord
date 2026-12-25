// Smith Good Morning Off Pins:
// a good morning in a Smith machine started from a dead stop with the bar resting
// on the safety pins at the bottom. Feet about hip width and planted, knees soft, the bar across the upper traps (hands 80
// cm apart, overhand, elbows down). From the bottom (trunk close to level, flat back, bar on the pins) the hips drive
// forward to stand tall, then the hips push back and the trunk tips forward again until the bar settles back on the pins
// for a moment (each rep starts from a dead stop). Body motion from the safety-bar good morning
// (author-safety-bar-good-morning.js, balanced hinge), the shoulder girdle and arms set to hold a straight bar on the upper
// traps (the arm channels of author-barbell-full-squat.js: same bar seat on the trunk), the loop started at the bottom,
// then turned into a Smith move: rail line fitted to the bar path and every key shifted fore-aft on the planted feet so the
// bar sits on it (gear-g3lower smithify, mode 'root'); safety pins at the bottom bar height. Bilateral.
// Family build/families/b8-29.js.
const L = require('./lib');
const { R, V, r1, clone } = L;
const F = require('./families/b8-29');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
// time map: new loop time -> source loop time (source: stand 0-0.8, lower 0.8-2.8, bottom 2.8-3.1, rise 3.1-4.5, top 4.5-5.2)
const fmap = (t) => (t <= 0.8 ? 2.8 : t <= 2.2 ? 3.1 + (t - 0.8) : t <= 2.8 ? 4.5 : t <= 4.8 ? 0.8 + (t - 2.8) : 2.8);
const D = 5.4;
const src = require('./meta/safety-bar-good-morning.json');
const lerpCurve = (c, t) => { if (t <= c[0][0]) return c[0][1]; for (let i = 0; i + 1 < c.length; i++) if (t <= c[i + 1][0]) return c[i][1] + ((c[i + 1][1] - c[i][1]) * (t - c[i][0])) / (c[i + 1][0] - c[i][0] || 1); return c[c.length - 1][1]; };
const TS = [0, 0.8, 1.2, 1.6, 2.2, 2.8, 3.4, 4.0, 4.8, 5.4];
const activation = Object.fromEntries(Object.entries(src.activation).map(([m, c]) => [m, TS.map((t) => [t, +lerpCurve(c, fmap(t)).toFixed(2)])]));
const timeline = Object.assign({}, src.timeline, { duration: D, phases: [
  { id: 'setup', label: 'Bottom: bar on the pins', start: 0, end: 0.8, breath: 'inhale', cue: 'c1' },
  { id: 'rise', label: 'Drive the hips forward', start: 0.8, end: 2.2, breath: 'exhale', cue: 'c2' },
  { id: 'top', label: 'Stand tall', start: 2.2, end: 2.8, breath: 'inhale', cue: 'c3' },
  { id: 'lower', label: 'Hinge back to the pins', start: 2.8, end: 4.8, breath: 'hold', cue: 'c4' },
  { id: 'reset', label: 'Dead stop on the pins', start: 4.8, end: D, breath: 'natural', cue: 'c5' }] });
const meta = F.meta('safety-bar-good-morning', {
  id: 'smith-good-morning-off-pins', name: 'Smith Good Morning Off Pins', url: '',
  aliases: ['Smith machine good morning from pins', 'Dead-stop Smith good morning', 'Pin good morning in the Smith machine'],
  exercise: { equipment: ['Smith machine (safety pins)'] },
  cues: [
    { phase: 'setup', text: 'Set the safety pins so the bar rests on them with the trunk close to level. Get under the bar on the pins, bar across the upper traps, hands just outside the shoulders, feet hip width, knees soft, back flat; brace hard.' },
    { phase: 'rise', text: 'Drive the hips forward and lift the bar off the pins, trunk rising with a flat back until you stand tall.' },
    { phase: 'top', text: 'Stand tall with the glutes squeezed; take a breath and brace again.' },
    { phase: 'lower', text: 'Push the hips back and tip the trunk forward with a flat back, knees soft, until the bar settles on the pins.' },
    { phase: 'reset', text: 'Let the bar rest on the pins for a moment without losing the brace or the flat back; start the next rep from the dead stop.' },
  ],
  mistakes: [['Rounding the back to reach the pins', 'Raise the pins so the back stays flat at the bottom.'], ['Squatting the bar up', 'Keep the knees soft and still; the hips do the work.'], ['Losing the brace on the pins', 'Stay tight during the pause; the bar only rests, you do not relax.'], ['Bar on the neck', 'Squeeze the shoulder blades together and set the bar on the muscle of the upper traps.']],
  safety: {
    cautions: ['Set the pins at a height where the back stays flat at the bottom; start light.', 'Practise with an empty bar first.', 'Keep the bar on the muscle of the upper back, never on the bones of the neck.', 'Low back pain: stop the set and use a lighter load or a hip hinge with a dowel.', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    modify: ['Higher pins for a shorter range.', 'Lighter load.'], regressions: ['Hip hinge with a dowel on the back.', 'Body-weight good morning.'], progressions: ['Heavier load in small steps.', 'Lower pins as the hamstrings allow.'],
  },
  timeline, activation,
});
meta.exercise.kinematics.push({ measure: 'Bar path', setup: '', peak: '', norm: 'Fixed by the guide rails; each rep starts from the bar resting on the pins (dead stop)', sources: [] });
require('fs').writeFileSync(require('path').join(__dirname, 'meta/smith-good-morning-off-pins.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
// base: the safety-bar good morning, started at the bottom, with straight-bar arms
const ssb = F.read('safety-bar-good-morning'), tl = R.buildTimeline(ssb), fs = require('./meta/barbell-full-squat.json');
const fsq = F.read('barbell-full-squat'), arms = fsq.poses[fsq.keyframes[0].pose].ch;
const poses = {}, keyframes = [];
for (let i = 0; i <= Math.round(D * 10); i++) {
  const t = +(i / 10).toFixed(2), p = F.round(clone(tl.pose(fmap(t))));
  for (const j of ['sc_r', 'sc_l', 'shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l']) p.ch[j] = clone(arms[j]);
  poses[`k${i}`] = p; keyframes.push({ t, pose: `k${i}` });
}
const base = Object.assign(clone(ssb), { poses, keyframes, props: [BB.barbellProp()], timeline });
F.smithFrom('smith-good-morning-off-pins', base, { mode: 'root', safetyDrop: 0.5, edit: (ex, r) => {
  const drop = F.reachFix(ex, r.line, { tol: 0.004 }); console.log(`  root lowered by up to ${drop.toFixed(2)} cm where the feet could not reach`);
  const lo = Math.min(...Object.values(ex.poses).map((p) => EQ.barAt(L.fk(p, ex.contacts), 'bar').c[1])); r.sm.prop.params.safetyY = Math.floor(lo - 0.5); r.sm.safetyY = r.sm.prop.params.safetyY; r.sm.barMin = Math.min(r.sm.barMin, lo - 0.5);
  F.K9.setKin(ex, 'Tempo', 'setup', 'Start from the bar on the pins (0.8 s)'); F.K9.measureRange(ex, null, { pad: 5 }); F.K9.setKin(ex, 'Tempo', 'peak', '1.4 s up, 0.6 s tall, 2 s down to the pins, 0.6 s dead stop');
} });
