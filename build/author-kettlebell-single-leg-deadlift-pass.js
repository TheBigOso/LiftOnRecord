// Kettlebell Single Leg Deadlift Pass:
// standing on the right leg (knee soft), one kettlebell in the left hand,
// the left foot just off the floor. Hinge on the right hip with a flat back while the left leg reaches back in line with
// the trunk; at the bottom the hands meet under the shoulders and the bell is passed from the left hand to the right; stand
// tall holding it in the right hand, hinge again and pass it back to the left hand at the bottom, stand. Two reps per loop.
// The free arm stays relaxed with a soft bend. Right foot planted (the player mirrors to the left leg). Hinge, free leg and
// balance from the single-leg dumbbell Romanian deadlift author (captured); at the bottom key both hands are solved onto
// the handle (b7-10 twoHandsAt). The bell is the free kettlebell of src/gear/b7-09-kbfree.js (hold 'pass': it hangs from
// the hand with the straighter elbow, and moves between the hands while both are on the handle).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const B = require('./families/b8-39');
const { D, T } = B;
const meta = D.mkMeta('single-leg-dumbbell-romanian-deadlift', {
  id: 'kettlebell-single-leg-deadlift-pass', name: 'Kettlebell Single Leg Deadlift Pass', url: '',
  aliases: ['Single-leg kettlebell deadlift with hand-to-hand pass', 'Kettlebell single-leg RDL pass', 'One-leg deadlift kettlebell pass'],
  exercise: { equipment: ['Kettlebell'] },
  addMuscles: { stabilizer: ['forearm_flexors_r', 'lats_r'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_l', from: 0.6, to: 2.4, label: 'Bell down by the standing shin' }, { id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', normBand: [70, 100], label: 'Standing hip hinges to about level' }],
});
B.actFrom(meta, 'forearm_flexors_r', 'forearm_flexors_l', 1); B.actFrom(meta, 'lats_r', 'lats_l', 1);
const DUR = 10.4;
B.timeline(meta, DUR, [['setup', 'Balance, bell in the left hand', 0, 0.6], ['lower', 'Hinge on one leg', 0.6, 2.4, 'inhale'], ['pass', 'Pass to the right hand', 2.4, 2.9, 'hold'], ['rise', 'Stand tall', 2.9, 4.3, 'exhale'], ['lower2', 'Hinge again', 4.8, 6.6, 'inhale'], ['pass2', 'Pass back to the left hand', 6.6, 7.1, 'hold'], ['rise2', 'Stand tall', 7.1, 8.5, 'exhale'], ['reset', 'Balance, reset', 8.5, DUR]], [
  'Stand on the right foot, knee soft, the kettlebell in the left hand, left foot just off the floor.',
  'Hinge at the right hip with a flat back while the left leg reaches back in line with the trunk; the bell hangs straight down by the standing shin.',
  'At the bottom bring both hands to the handle under your shoulders and pass the bell to the right hand.',
  'Drive the hip forward to stand tall with the bell in the right hand; the left leg swings back under you.',
  'Hinge again, the bell in the right hand, pelvis square.',
  'Pass the bell back to the left hand at the bottom.',
  'Stand tall with the bell in the left hand.',
  'Balance; repeat, then switch legs.',
]);
B.actPhases(meta, { setup: 0.3, lower: 0.75, pass: 0.85, rise: 1, lower2: 0.75, pass2: 0.85, rise2: 1, reset: 0.3 });
meta.exercise.mistakes = [
  ['Rushing the pass and losing balance', 'Pause at the bottom, both hands on the handle, then let go.'],
  ['Rounding the back to reach the hands together', 'Keep the back flat; bring the arms to the bell, not the chest.'],
  ['Hips opening toward the free-leg side', 'Keep the pelvis square, toes of the free foot pointing down.'],
  ['Standing knee locking or bending too much', 'Keep a soft, fixed knee bend.'],
  ['Bell swinging away from the shin', 'Lower slowly so it hangs straight down.'],
].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
meta.exercise.safety = Object.assign({}, meta.exercise.safety, { regressions: ['Single-leg deadlift without the pass, free hand on a wall.', 'Kickstand (staggered) deadlift pass.'], progressions: ['Heavier bell.', 'Pause 2 s at the bottom before the pass.'] });
B.saveMeta(meta);
const src = D.runAuthor('single-leg-dumbbell-romanian-deadlift');
const ex = D.rebase(src, meta);
const hs = Object.keys(src.poses).filter((k) => /^h\d$/.test(k)).sort(), last = hs[hs.length - 1];
const BEND = +(process.env.BEND ?? 30);
const bent = (p, s) => { const q = clone(p); q.ch[`elbow_${s}`] = { flex: r1(q.ch[`elbow_${s}`].flex + BEND) }; return q; };
const poses = {};
for (const k of hs.slice(0, -1)) { poses[`A${k}`] = bent(src.poses[k], 'r'); poses[`B${k}`] = bent(src.poses[k], 'l'); }
// bottom: both hands on the handle under the shoulders, by the standing shin
{
  const p = src.poses[last], W = L.fk(p, ex.contacts);
  const gl = B.EQ.gripPoint(W, 'l').p, gr = B.EQ.gripPoint(W, 'r').p, c = V.scale(V.add(gl, gr), 0.5);
  c[0] += +(process.env.CX ?? 6);
  poses.bot = T.twoHandsAt(p, c, [0, 0, 1], { w: 11, fingers: [0, -1, 0], state: {} });
  const ref = poses[`A${hs[hs.length - 2]}`];
  for (const sd of ['r', 'l']) for (const [j, c2] of [['wrist', 'pron'], ['shoulder', 'axial'], ['shoulder', 'plane']]) { const v = poses.bot.ch[`${j}_${sd}`][c2], r0 = ref.ch[`${j}_${sd}`][c2]; poses.bot.ch[`${j}_${sd}`][c2] = r1(v + 360 * Math.round((r0 - v) / 360)); }
}
const mk = hs.slice(0, -1), dd = 1.8 / mk.length, du = 1.4 / mk.length;
const down = (pre, t0) => mk.map((k, i) => ({ t: +(t0 + dd * i).toFixed(3), pose: `${pre}${k}` }));
const up = (pre, t0) => mk.slice().reverse().map((k, i) => ({ t: +(t0 + du * (i + 1)).toFixed(3), pose: `${pre}${k}` }));
const n = hs.length - 1;
const keyframes = [{ t: 0, pose: `A${hs[0]}` }, ...down('A', 0.6), { t: 2.4, pose: 'bot' }, { t: 2.9, pose: 'bot' }, ...up('B', 2.9), { t: 4.8, pose: `B${hs[0]}` },
  ...down('B', 4.8).slice(1), { t: 6.6, pose: 'bot' }, { t: 7.1, pose: 'bot' }, ...up('A', 7.1), { t: DUR, pose: `A${hs[0]}` }];
void n;
ex.poses = poses; ex.keyframes = keyframes;
const KBP = D.kbFree('kb', { hold: 'pass', hang: true, band: 10 });
ex.props = [KBP];
const set = B.H.setKin(ex);
set('Load position', 'setup', 'Kettlebell in the left hand (opposite the standing leg), passed to the right hand at the bottom');
D.measureRange(ex, meta, { pad: 8 });
B.saveMeta(Object.assign(meta, { checks: clone(ex.checks) }));
const ws = []; { const tl = L.R.buildTimeline(ex); for (const t of [0.3, 2.65, 3.6, 4.5, 6.85, 7.8, 9.5]) { const W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); ws.push([t, +D.freeBellAt(W, KBP.params).w.toFixed(2)]); } }
console.log('holding hand weight (1 = right) at', JSON.stringify(ws));
B.gateAll(ex, { planted: ['leg_r'], maxJump: 15 });
const rep = D.check(ex, { kbs: [{ free: KBP.params, skip: /^(hand|thumb|forearm)_/ }] });
console.log('free bell', JSON.stringify(rep.bell));
if (rep.bell.body.d < -0.5 || rep.bell.floor < 0) { console.error('FAIL bell', JSON.stringify(rep.bell)); process.exitCode = 1; }
