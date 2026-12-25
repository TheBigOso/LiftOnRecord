// Kettlebell Alternating Swing:
// a one-arm Russian swing that changes hands at the top of each swing.
// Feet a little wider than the hips, toes slightly out, both feet planted. The right hand hikes the bell back between the
// thighs with a hip hinge and the hip snap floats it to chest height on a straight arm; at the float the left hand
// takes the handle beside the right, the right lets go, and the left hand rides the bell down into the next hinge and up
// again, where the right hand takes it back; then the bell is parked hanging in front. The free arm stays bent beside
// the body (guard position) between hand-offs. Bilateral (alternating). Built from the kettlebell swing author (hinge and
// straight-arm swing solve, both hands on the handle at every key) with each free arm blended to a guard pose between
// the hand-offs; the bell is a free kettlebell prop that changes hands (src/gear/b7-09-kbfree.js: the holding hand is the
// one with the straighter elbow, blended during the hand-off while both hands are on the handle).
const L = require('./lib');
const { clone, r1 } = L;
const D = require('./families/b7-09');

const meta = D.mkMeta('kettlebell-swing', {
  id: 'kettlebell-alternating-swing', name: 'Kettlebell Alternating Swing', url: '',
  aliases: ['Kettlebell hand-to-hand swing', 'Alternating one-arm kettlebell swing', 'KB switch swing'],
  exercise: { difficulty: 'Intermediate', laterality: 'Alternating (the bell changes hands at the top of each swing)',
    muscles: { target: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l'], synergist: ['spinal_extensors_r', 'spinal_extensors_l', 'glute_med_r', 'glute_med_l', 'quads_r', 'quads_l', 'adductors_r', 'adductors_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'ant_deltoid_r', 'ant_deltoid_l', 'forearm_flexors_r', 'forearm_flexors_l', 'lats_r', 'lats_l', 'serratus_r', 'serratus_l'] } },
  labels: ['Stand tall, bell in the right hand', 'Hike back', 'Snap up, switch hands', 'Fall and hinge (left hand)', 'Snap up, switch back', 'Park', 'Reset'],
  guideLabels: ['Hips snap, bell floats to the hand-off', 'Hinge at the bottom'],
  cues: [
    'Feet a little wider than the hips, toes slightly out, the kettlebell in the right hand, palm toward you; free arm bent by your side.',
    'Hinge: push the hips back and hike the bell high between the thighs, forearm close to them.',
    'Snap the hips and stand tall; as the bell floats at chest height, the left hand takes the handle and the right lets go.',
    'Let it fall with the left hand; hinge late and hike it back between the legs.',
    'Snap again and pass the bell back to the right hand at the float; keep the shoulders and hips square.',
    'Let the bell slow and stop hanging in front.',
    'Stand tall, breathe.',
  ],
  mistakes: [
    ['Switching hands low in the swing', 'Pass the bell only at the float, when it is weightless.'],
    ['Twisting toward the working arm', 'Keep the shoulders and hips square.'],
    ['Lifting with the arm', 'The hip snap floats the bell; the arm stays long.'],
    ['Free arm flailing', 'Keep the free arm bent by your side, ready for the hand-off.'],
    ['Leaning back at the top', 'Finish tall: glutes tight, ribs down.'],
  ],
  safety: { cautions: ['Master the two-hand and one-arm swing first (clinical opinion).', 'Pass the bell gently with both hands on the handle; never throw it; clear the space around you.', 'Low back pain: stop and regress to the deadlift pattern (clinical opinion).'], regressions: ['One-arm swing without switching.', 'Two-hand swing.'], progressions: ['Heavier bell.', 'Continuous switches for time.'] },
});
for (const id of ['serratus_r', 'serratus_l']) meta.activation[id] = meta.activation.core.map(([t, v]) => [t, +(v * 0.6).toFixed(2)]);
const src = D.rebase(D.runAuthor('kettlebell-swing'), meta);
// each keyframe gets its own pose (the free arm differs by time)
const GUARD = { shoulder: { plane: 15, elev: 22, axial: 10 }, elbow: { flex: +(process.env.GE ?? 75) }, wrist: { pron: 80, flex: 0, dev: 0 } };
const sm = (x) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const ramp = (t, a, b) => sm((t - a) / (b - a));
const T1 = 2.08, T2 = 3.58, S1 = 1.82, F1 = 2.34, S2 = 3.32, F2 = 3.84;
const gR = (t) => (t <= T1 ? 0 : t <= F1 ? ramp(t, T1, F1) : t <= S2 ? 1 : t <= T2 ? 1 - ramp(t, S2, T2) : 0);
const gL = (t) => (t <= S1 ? 1 : t <= T1 ? 1 - ramp(t, S1, T1) : t <= T2 ? 0 : t <= F2 ? ramp(t, T2, F2) : 1);
const lerpCh = (a, b, f) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = r1((a[k] ?? 0) + ((b[k] ?? 0) - (a[k] ?? 0)) * f); return o; };
const poses = {}, keyframes = [];
src.keyframes.forEach((k, i) => {
  const p = clone(src.poses[k.pose]);
  for (const [s, g] of [['r', gR(k.t)], ['l', gL(k.t)]]) if (g > 0) for (const j of ['shoulder', 'elbow', 'wrist']) p.ch[`${j}_${s}`] = lerpCh(p.ch[`${j}_${s}`], GUARD[j], g);
  poses[`k${i}`] = p; keyframes.push({ t: k.t, pose: `k${i}` });
});
const ex = src; ex.poses = poses; ex.keyframes = keyframes;
const P = { hold: 'pass', hang: false, band: 10 };
ex.props = [D.kbFree('kettlebell', P)];
const holder = [];
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ free: P, probe: (W, fc, t) => holder.push([t, fc.k.w]) }] });
// the bell must be in the right hand before the first hand-off, the left between them, the right after the second
const wAt = (t) => holder.reduce((a, b) => (Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a))[1];
rep.holder = { start: +wAt(1.35).toFixed(2), mid: +wAt(2.85).toFixed(2), end: +wAt(4.6).toFixed(2), top1: +wAt(T1).toFixed(2) };
if (rep.holder.start < 0.95 || rep.holder.mid > 0.05 || rep.holder.end < 0.95) rep.bad.push(`bell in the wrong hand ${JSON.stringify(rep.holder)}`);
ex.exercise.kinematics.forEach((k) => { if (k.measure === 'Grip') { k.setup = 'One hand on the handle; both hands side by side on it only at the float (hand-off)'; k.peak = 'Right hand, then left, then right (two hand-offs per loop)'; } });
D.finish(ex, rep, 'Kettlebell Alternating Swing');
