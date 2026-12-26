// Twisted Leg Raise. Supine on a
// mat, arms out at about 45 degrees palms down (planted hands), straight legs together with the heels hovering just off the
// mat. Raise both straight legs toward vertical while rolling the pelvis so the legs travel up and over to the right,
// lower them back to the hover through the middle, then raise them up and over to the left. The upper back and shoulders
// stay on the mat. Bilateral (both sides in one loop). Legs set per key (b7-37 legHK) and the pelvis rolled with the upper
// back locked (b7-37 makeTwist), so every key carries the same root yaw / pitch / roll set.
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/core-a');
const K = require('./families/b7-37');
const P = require('./families/b8-64');
const ID = 'twisted-leg-raise';

const meta = P.derive('lying-leg-raise', ID, {
  url: '', name: 'Twisted Leg Raise',
  aliases: ['Lying leg raise with a twist', 'Rotating leg raise', 'Side-to-side lying leg raise'],
  difficulty: 'Intermediate', mechanics: 'Compound (hip flexion with trunk rotation)', plane: 'Multiplanar', laterality: 'Bilateral, alternating sides',
  muscles: { target: ['hip_flexors*', 'core', 'obliques*'], synergist: ['adductors*'], stabilizer: ['quads*', 'lats*', 'post_deltoid*'] },
  cueText: { c1: 'On your back, arms out at about 45 degrees palms down, straight legs together, heels just off the mat.', c2: 'Raise the straight legs up and over to the right, rolling the pelvis a little; shoulders stay down.', c3: 'Pause with the legs high and to the side.', c4: 'Lower slowly back to the middle, heels just off the mat.', c5: 'Repeat up and over to the left.' },
  labels: { raise: 'Raise to the right', top: 'Pause', lower: 'Lower', reset: 'Raise to the left and lower' },
  mistakes: [{ id: 'm1', mistake: 'Swinging the legs over', fix: 'Raise and turn them slowly, under control.' }, { id: 'm2', mistake: 'Shoulders lifting off the mat as the legs turn', fix: 'Press both arms into the floor and keep the turn small.' }, { id: 'm3', mistake: 'Low back arching at the bottom', fix: 'Keep the heels higher or bend the knees a little.' }],
  kinNorm: { 'Legs from the floor': 'From a hover to about 70-80 degrees (clinical opinion)', 'Pelvis and low back': 'Pelvis rolls about 25 degrees to each side; upper back on the mat (clinical opinion)' },
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Disc problems: keep the twist small; rotation under load stresses the disc (McGill 1998).', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Bend the knees.', 'Smaller twist.'], regressions: ['Lying leg raise.', 'Bent-knee lying twist.'], progressions: ['Slower lowering.', 'Wipers (straight leg).'] },
  noteFor: (k) => (/obliques/.test(k) ? 'Roll the pelvis to each side and bring it back (clinical opinion).' : /post_deltoid|lats/.test(k) ? 'The arms press into the floor to anchor the shoulders (clinical opinion).' : 'Helps steady the legs and trunk (clinical opinion).'),
  sources: undefined,
});
// sources: keep the lying leg raise list and add McGill for the rotation caution
{ const fs = require('fs'), path = require('path'), G = require('./families/g3-meta'); const e = meta.exercise; if (!e.sources.some((s) => s.id === 'mcgill1998')) e.sources.push(G.source('mcgill1998')); fs.writeFileSync(path.join(__dirname, 'meta', `${ID}.json`), JSON.stringify(require('./clean-meta')(meta), null, 1)); }

const HC = C.handContacts();
let base0 = K.supine90(0);
base0 = C.plantHands(base0, C.handTargets(base0, { abd: 45, flex: 12 }), HC);
const legs = (hip, knee = 3) => K.legHK(K.legHK(base0, 'r', hip, knee, -20, -2), 'l', hip, knee, -20, -2);
const TW = {};
const at = (hip, th, knee = 3) => { const k = `${hip}`; if (!TW[k]) TW[k] = K.makeTwist(legs(hip, knee)); return TW[k](th); };
const HOVER = 10, TOP = 78, ROLL = 24;
const poses = { hover: at(HOVER, 0), r1: at(40, ROLL * 0.4), r2: at(TOP, ROLL), r2h: at(TOP + 2, ROLL + 1), r3: at(40, ROLL * 0.5), l1: at(40, -ROLL * 0.4), l2: at(TOP, -ROLL), l2h: at(TOP + 2, -ROLL - 1), l3: at(40, -ROLL * 0.5) };
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
// right: raise (0.6-2.1), top (2.1-2.5), lower (2.5-5.0, halfway back to the hover); left: inside the reset phase is too short,
// so the left raise uses the second half of 'lower' and 'reset' (retimed below)
const keyframes = K.keysFrom([['hover', 0], ['hover', 0.5], ['r1', 1.2], ['r2', 1.9], ['r2h', 2.3], ['r3', 3.0], ['hover', 3.7], ['l1', 4.4], ['l2', 5.1], ['l2h', 5.5], ['l3', 6.2], ['hover', 6.9], ['hover', 7.4]]);
meta.timeline.duration = 7.4;
Object.assign(T.setup, { start: 0, end: 0.5 }); Object.assign(T.raise, { start: 0.5, end: 1.9 }); Object.assign(T.top, { start: 1.9, end: 2.3 }); Object.assign(T.lower, { start: 2.3, end: 3.7 }); Object.assign(T.reset, { start: 3.7, end: 7.4 });
for (const k of Object.keys(meta.activation)) { const c = meta.activation[k]; const pk = Math.max(...c.map((x) => x[1])), lo = c[0][1]; meta.activation[k] = [[0, lo], [0.5, lo], [1.9, pk], [2.3, pk], [3.7, lo + (pk - lo) * 0.3], [5.1, pk], [5.5, pk], [6.9, lo + (pk - lo) * 0.3], [7.4, lo]]; }
meta.checks.stillJoints = [];
require('fs').writeFileSync(require('path').join(__dirname, 'meta', `${ID}.json`), JSON.stringify(require('./clean-meta')(meta), null, 1));
const ex = C.buildModule(meta, poses, keyframes, HC);
const W0 = L.fk(poses.hover, HC), T6 = W0.spine_t6.p;
const rep = K.finish(ID, ex, { lo: 4, hi: 4, fns: { upperBack: (W) => V.len(V.sub(W.spine_t6.p, T6)), tilt: K.hipTilt, heel: (W) => C.minOf(W, ['foot_r', 'foot_l', 'calf_r', 'calf_l']), leg: (W) => C.legFromFloor(W) },
  extra: (r) => [r.upperBack[1] > 1.5 && 'upper back moves', r.heel[0] < 1.5 && 'heels touch the mat'] });
const set = (p, f, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(p)); k[f] = v; };
const Wt = L.fk(poses.r2, HC), d = (v) => `≈${Math.round(v)}°`;
set('Legs from the floor', 'setup', `Heels ${r1(C.minOf(W0, ['foot_r', 'calf_r']))} cm off the mat`); set('Legs from the floor', 'peak', `Hip flexion ${d(poses.r2.ch.hip_r.flex)} with the legs over to the side`);
set('Hip flexion', 'setup', d(poses.hover.ch.hip_r.flex)); set('Hip flexion', 'peak', d(poses.r2.ch.hip_r.flex));
set('Knee', 'setup', d(poses.hover.ch.knee_r.flex)); set('Knee', 'peak', d(poses.r2.ch.knee_r.flex));
set('Pelvis and low back', 'setup', 'Square on the mat'); set('Pelvis and low back', 'peak', `Pelvis rolled ${d(Math.abs(K.hipTilt(Wt)))} to each side; upper back still`);
set('Tempo', 'setup', 'Hover 0.5 s'); set('Tempo', 'peak', 'Per side: 1.4 s up and over, 0.4 s pause, 1.4 s down');
L.write(ex);
