// Barbell Pullover To Press:
// lying on a flat bench (the bench-press base: glutes on the seat, upper back and head on the pad,
// feet planted), overhand grip about shoulder width (46 cm between the handle centres). From straight arms over the
// shoulders the bar lowers to the lower chest; then a bent-arm pullover: elbows bent and pointing toward the head end, the
// bar travels up over the face and back behind the head to about the height of the pad, stretching the lats and chest;
// it is pulled back over the face to the chest the same way, then pressed up to straight arms. Press path from
// b5-bbpress lyingPress on the b3-chest bench base; pullover path: both arms solved onto the bar at every key from the
// chest pose (b6-01 segment: one continuous branch, refined where the grip width could drift). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/b3-chest');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const P5 = require('./families/b5-bbpress');
const F6 = require('./families/b6-01');
const M8 = require('./families/b8-15');
const ID = 'barbell-pullover-to-press';
const meta = M8.meta({
  id: ID, name: 'Barbell Pullover To Press', url: M8.gv(967, ID), difficulty: 'Intermediate',
  aliases: ['Barbell pullover and press', 'Bent-arm pullover to bench press', 'Pullover-press combo'],
  bodyPart: 'Back (latissimus dorsi) and chest', secondary: ['Triceps', 'Front deltoids', 'Serratus anterior'], equipment: ['Barbell', 'Flat bench'],
  mechanics: 'Compound (shoulder extension in the pullover, then shoulder flexion / horizontal adduction and elbow extension in the press)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['lats*', 'pec*'], synergist: ['triceps*', 'ant_deltoid*', 'serratus*', 'teres_major*'], stabilizer: ['core', 'forearm_flexors*', 'rhomboids_midtrap*'], lengthened: ['lats*', 'pec*'] },
  notes: { lats: 'Pull the bar back from behind the head in the bent-arm pullover (Campos 2014; Washif 2016).', pec: 'Active in the pullover and the main mover in the press (Campos 2014; Saeterbakken 2021).', triceps: 'Extend the elbows in the press (Saeterbakken 2021).', ant_deltoid: 'Assists the press (clinical opinion).', serratus: 'Holds the shoulder blades on the ribs overhead (clinical opinion).', teres_major: 'Assists the lats in the pullover (clinical opinion).', core: 'Keeps the ribs down as the arms go overhead (clinical opinion).', forearm_flexors: 'Hold the bar (clinical opinion).', rhomboids_midtrap: 'Keep the shoulder blades set on the bench (clinical opinion).' },
  breathing: ['Breathe in as the bar goes back behind the head, breathe out as you pull it over the face; breathe in at the chest and out as you press.', 'About 1.4 s down, 1.8 s pullover back, 1.6 s over, 1.2 s press'],
  rx: { sets: '3', reps: '8-12', tempo: 'Slow pullover, controlled press', rest: '60-90 s', progression: 'Light load first: the shoulders must tolerate the overhead stretch; add load to the press part slowly.' },
  phases: [
    { id: 'setup', label: 'Arms straight over the chest', end: 0.8, cue: 'Lie on a flat bench, feet flat, shoulder blades back and down. Overhand grip about shoulder width, arms straight over the shoulders.', w: 0.2 },
    { id: 'lower', label: 'Lower to the chest', end: 2.2, breath: 'inhale', cue: 'Lower the bar to the lower chest, elbows tucked.', w: 0.5 },
    { id: 'pullover', label: 'Pullover back', end: 4.0, breath: 'inhale', cue: 'Keep the elbows bent and point them toward the head: take the bar up over the face and back behind the head to about the height of the bench.', w: 0.7 },
    { id: 'over', label: 'Pull over to the chest', end: 5.6, breath: 'exhale', cue: 'Pull the bar back over the face to the chest with the lats, elbows still bent; ribs stay down.', w: 0.9 },
    { id: 'press', label: 'Press', end: 6.8, breath: 'exhale', cue: 'Press the bar up from the chest to straight arms over the shoulders.', w: 1 },
    { id: 'reset', label: 'Reset', end: 7.4, cue: 'Re-set the shoulder blades and breathe.', w: 0.2 },
  ],
  mistakes: [['Arching the low back as the bar goes overhead', 'Ribs down, glutes on the bench; stop the pullover where the back starts to lift.'], ['Hitting the face or bench with the bar', 'Keep the elbows bent and the bar path high over the face; stop at bench height.'], ['Straightening the arms in the pullover', 'Hold the elbow bend; straight arms put a long lever on the shoulders.'], ['Bouncing the bar off the chest before the press', 'Touch lightly, then press.']],
  kin: [['Grip width', 'About shoulder width, overhand (clinical opinion)', []], ['Shoulder flexion', 'Bent-arm pullover from arms over the chest to the upper arms past the head; a bent-arm pullover raised peak activity versus the straight-arm version (Washif 2016); pectoralis and latissimus both active (Campos 2014)', ['washif2016', 'campos2014']], ['Elbow flexion', 'Bent about 90 degrees or more through the pullover; straight at the top of the press (clinical opinion)', []], ['Bar path', 'Chest, up over the face, behind the head to bench height, back the same way, then pressed over the shoulders (common coaching)', []], ['Knee flexion', 'Feet flat on the floor with the knees bent about 90 degrees, like the bench set-up in Solstad 2020', ['solstad2020']], ['Tempo', 'Slow and controlled through the pullover (clinical opinion)', []]],
  safety: { cautions: ['Use a light bar; the overhead stretch limits the load, not the press.', 'Shoulder pain overhead: shorten the pullover or skip it.', 'Use collars so the plates cannot slide.'], modify: ['Shorten the pullover (stop with the bar over the forehead).'], regressions: ['Dumbbell pullover.', 'Barbell bench press with a pause.'], progressions: ['Slower pullover.', 'Heavier bar (press part).'] },
  act: { lats: [0.1, 0.7], pec: [0.12, 0.75], triceps: [0.1, 0.6], ant_deltoid: [0.1, 0.5], serratus: [0.1, 0.4], teres_major: [0.08, 0.4] },
  guides: [{ id: 'barPath', kind: 'path', joint: 'wrist_r', from: 2.2, to: 4.0, label: 'Bar over the face to behind the head' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', label: 'Elbows stay bent in the pullover' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['leg_r', 'leg_l'] },
});
const GW = +(process.env.GW ?? 46);
const BASE = C.benchBase(0);
const { B, base, contacts } = BASE;
// press path (chest <-> straight arms) on the same base; phases for lyingPress: hold / down / pause / up / end
const pMeta = clone(meta); pMeta.timeline.phases = [{ id: 'a', start: 0, end: 0.8 }, { id: 'b', start: 0.8, end: 2.2 }, { id: 'c', start: 2.2, end: 2.4 }, { id: 'd', start: 2.4, end: 3.6 }, { id: 'e', start: 3.6, end: 4 }]; pMeta.timeline.duration = 4;
const PP = P5.lyingPress(pMeta, { GW, bottomDX: 14, flare: 30, dip: 34, foreW: 1.0, wristBot: -15, wristTop: -8, n: 14, base: BASE });
const W0 = PP.W0, S = PP.S, cb = PP.cb;
// press keys (f = 0 bottom ... 1 top) from lyingPress' poses
const pressK = [{ f: 0, pose: PP.poses.bottom }]; { const ks = Object.keys(PP.poses).filter((k) => /^k\d+$/.test(k)).sort((a, b) => +a.slice(1) - +b.slice(1)); const n = ks.length + 1; ks.forEach((k, i) => pressK.push({ f: (i + 1) / n, pose: PP.poses[k] })); pressK.push({ f: 1, pose: PP.poses.top }); }
// pullover path: waypoints around the shoulder (x toward the feet, y up), smooth Catmull-Rom through them
const Sx = S[0], By = B.top;
const WP = [[cb[0], cb[1]], [Sx + 6, +(process.env.Y1 ?? 88)], [Sx - 14, +(process.env.Y2 ?? 90)], [Sx - 30, +(process.env.Y3 ?? 80)], [Sx + +(process.env.XE ?? -42), By + +(process.env.YE ?? 10)]];
const cr = (p0, p1, p2, p3, t) => [0, 1].map((i) => 0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t * t * t));
const pathAt = (f) => { const n = WP.length - 1, u = Math.min(n - 1e-9, f * n), i = Math.floor(u), t = u - i; const P = (k) => WP[Math.max(0, Math.min(n, k))]; const q = cr(P(i - 1), P(i), P(i + 1), P(i + 2), t); return [q[0], q[1], 0]; };
const Fr = C.trunkFrame(W0), E0 = C.upperArmDir(Fr, 30, 34), EM = V.norm([-0.25, 0.9, 0.35]), E1 = V.norm([-0.92, 0.32, 0.22]);
const th0 = Math.atan2(0.6, 1), ROT = +(process.env.ROT ?? 110) * Math.PI / 180;
const spec = {
  body: () => clone(base),
  bar: (W, p, f) => pathAt(f),
  elbow: (W, f) => V.add(S, V.scale(f < 0.5 ? X_slerp(E0, EM, F6.smooth(f * 2)) : X_slerp(EM, E1, F6.smooth(f * 2 - 1)), L.UA)),
  elbowW: () => +(process.env.EW ?? 0.8),
  palm: (f) => { const a = th0 + ROT * F6.smooth(f); return [Math.cos(a), Math.sin(a), 0]; }, thumb: [0, 0, -1], dirW: +(process.env.DW ?? 0.25),
  wrist: (f) => -15 + 10 * f,
};
function X_slerp(a, b, f) { const d = Math.max(-1, Math.min(1, V.dot(a, b))), w = Math.acos(d); if (w < 1e-4) return a; return V.norm(V.add(V.scale(a, Math.sin((1 - f) * w) / Math.sin(w)), V.scale(b, Math.sin(f * w) / Math.sin(w)))); }
const pull = F6.segment(spec, contacts, GW, { n: 14, from: PP.poses.bottom });
const T = M8.T_(meta), D = meta.timeline.duration;
const poses = {}, kf = [];
const ease = (u) => u * u * (3 - 2 * u), inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const N = pressK.length - 1;
pressK.forEach((k, i) => { poses[`p${i}`] = k.pose; });
pull.forEach((k, i) => { if (i > 0) poses[`o${i}`] = k.pose; });
const M = pull.length - 1;
kf.push({ t: 0, pose: `p${N}` }, { t: T.setup[1], pose: `p${N}` });
for (let i = N - 1; i >= 0; i--) kf.push({ t: +(T.lower[0] + (T.lower[1] - T.lower[0]) * inv(1 - pressK[i].f)).toFixed(3), pose: `p${i}` });
for (let i = 1; i <= M; i++) kf.push({ t: +(T.pullover[0] + (T.pullover[1] - T.pullover[0] - 0.15) * inv(pull[i].f)).toFixed(3), pose: `o${i}` });
kf.push({ t: T.pullover[1], pose: `o${M}` });
for (let i = M - 1; i >= 1; i--) kf.push({ t: +(T.over[0] + (T.over[1] - T.over[0] - 0.1) * inv(1 - pull[i].f)).toFixed(3), pose: `o${i}` });
kf.push({ t: T.over[1] - 0.05, pose: 'p0' });
for (let i = 1; i <= N; i++) kf.push({ t: +(T.press[0] + (T.press[1] - T.press[0]) * inv(pressK[i].f)).toFixed(3), pose: `p${i}` });
kf.push({ t: D, pose: `p${N}` });
const ex = H.module_(meta, contacts, poses, kf);
// no bench-press stands: the bar would sweep through their uprights behind the head (the bar is handed off or taken
// from the floor)
ex.props = [B.prop, BB.barbellProp()];
let head = { d: 1e9 }, bench = 1e9;
const sw = BB.sweep(ex, { planted: ['leg_r', 'leg_l'], skip: /^(hand|thumb|forearm)_/, probe: (W, pz, t) => { const c = P5.clearHead(W); if (c.d < head.d) head = Object.assign(c, { t: +t.toFixed(2) }); const b = EQ.barAt(W, BB.GRIP).c; if (b[0] > -80 && b[0] < 40) bench = Math.min(bench, b[1] - EQ.BAR.shaftR - By); } });
M8.fit(ex, 'trunkFlexion', 3);
const Wb = L.fk(poses.p0, contacts), Wt = L.fk(poses[`p${N}`], contacts), Wo = L.fk(poses[`o${M}`], contacts);
const fl = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), [0, 1, 0]);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Grip width', 'setup', `${GW} cm between the handle centres`); set('Grip width', 'peak', `Constant (${sw.width[0]}-${sw.width[1]} cm over the loop)`);
set('Shoulder flexion', 'setup', `Upper arms ${d(fl(Wb))} from vertical with the bar on the chest`); set('Shoulder flexion', 'peak', `${d(fl(Wo))} from vertical behind the head`);
set('Elbow flexion', 'setup', `${d(BB.elbowOf(Wt, 'r'))} at the top, ${d(BB.elbowOf(Wb, 'r'))} at the chest`); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wo, 'r'))} behind the head`);
set('Bar path', 'setup', `Lower chest (${r1(cb[0] - S[0])} cm toward the feet from the shoulder joints)`); set('Bar path', 'peak', `Behind the head ${r1(S[0] - EQ.barAt(Wo, BB.GRIP).c[0])} cm past the shoulder joints, ${r1(bench)} cm or more above the pad; at least ${r1(head.d)} cm from the face`);
set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', `Hold ${T.setup[1]} s`); set('Tempo', 'peak', `${r1(T.lower[1] - T.lower[0])} s to the chest, ${r1(T.pullover[1] - T.pullover[0])} s pullover, ${r1(T.over[1] - T.over[0])} s back over, ${r1(T.press[1] - T.press[0])} s press`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} head ${JSON.stringify(head)} bench ${r1(bench)} grip press ${PP.gripWorst().toFixed(2)} pull ${pull.worst.toFixed(2)} keys ${M + 1} elbowBack ${r1(BB.elbowOf(Wo, 'r'))} fl ${r1(fl(Wo))}`);
const bad = [];
if (sw.widthRange > 1.2 || PP.gripWorst() > 0.5 || pull.worst > 0.6) bad.push('grip width');
if (sw.barFloor < 0 || sw.barBody < 0 || head.d < 0.5 || bench < 0) bad.push('bar into the body, face, bench or floor');
if (sw.slide > 0.05) bad.push('feet slide');
M8.fail(ID, bad);
