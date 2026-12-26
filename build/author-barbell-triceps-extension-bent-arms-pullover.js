// Barbell Triceps Extension Bent Arms Pullover:
// lying face up on a flat bench (the bench-press base: feet planted, head on the pad), overhand grip a
// little inside shoulder width (34 cm between the handle centres). Each rep: (1) with the upper arms still, about 8 degrees
// back from vertical, the elbows bend until the bar is about 3 cm above the forehead (skull crusher); (2) keeping that elbow
// bend, the upper arms travel back so the bar passes over the head and down behind it (bent-arm pullover; the deepest
// tilt is solved so the bar keeps clear of the head shapes and the bench); (3) the lats pull the bar back over the face;
// (4) the elbows straighten to the start. Bilateral. Family b5-bbpress.js (extDirs / extKey / refine / clearHead), as
// author-barbell-lying-triceps-extension-skull-crusher.js.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/b3-chest');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const F = require('./families/b5-bbpress');
const K = require('./families/b7-11');
const M = require('./families/b6-14');
const meta = require('./meta/barbell-triceps-extension-bent-arms-pullover.json');

const GW = 34, TILT0 = -8, FLEX_TOP = 5, HEAD_CLEAR = 3;
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const { B, base, contacts, foot } = C.benchBase(0);
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, dG = F.elbowToGrip(base);
const SEEDS = [[90, 90, -90, 10, -170], [90, 90, 0, 10, 90], [60, 80, -60, 30, 170], [100, 70, -80, 60, 170], [90, 80, 90, 40, 0]];
const key = (tilt, flex, prev) => F.extKey(base, contacts, F.extDirs([0, 1, 0], [-1, 0, 0], tilt, flex), { S, GW, d: dG, seeds: prev ? [F.seedOf(prev)] : SEEDS, wrist: -4, elbowW: 3, flex });
const benchClear = (W) => { const b = EQ.barAt(W, BB.GRIP); return b.c[0] < B.prop.center[0] - B.prop.size[0] / 2 ? 99 : b.c[1] - EQ.BAR.shaftR - B.top; };
// skull-crusher depth: bar HEAD_CLEAR cm above the head
let fa = 60, fb = 140, ref = key(TILT0, 60, null);
for (let i = 0; i < 16; i++) { const m = (fa + fb) / 2, q = key(TILT0, m, ref); if (F.clearHead(L.fk(q, contacts)).d > HEAD_CLEAR) { fa = m; ref = q; } else fb = m; }
const FLEX_B = r1(fa), refB = ref;
// pullover path: at each upper-arm tilt the elbows bend as far as FLEX_B allows while the bar keeps HEAD_CLEAR cm off the
// head (they open a little as the bar passes over the top of the head); the deepest tilt keeps the bar off the bench
const ext = F.refine((f, p) => F.strip(key(TILT0, FLEX_TOP + (FLEX_B - FLEX_TOP) * (1 - f), p)), 10, GW, contacts, { from: -1 });   // f 0 = bent, 1 = straight
const TAB = [[TILT0, FLEX_B]];
let prev = ext[0].pose;
for (let t = TILT0 - 6; t >= -74; t -= 6) {
  let a = 30, b = FLEX_B, best = null;
  const qa = key(t, a, prev); if (F.clearHead(L.fk(qa, contacts)).d < HEAD_CLEAR) break;
  best = qa;
  for (let i = 0; i < 10; i++) { const m = (a + b) / 2, q = key(t, m, best); if (F.clearHead(L.fk(q, contacts)).d >= HEAD_CLEAR) { a = m; best = q; } else b = m; }
  const W = L.fk(best, contacts); if (benchClear(W) < 2 || best.__err > 0.4) break;
  TAB.push([t, r1(a)]); prev = best;
}
const TILT_B = TAB[TAB.length - 1][0];
const flexAt = (t) => { for (let i = 1; i < TAB.length; i++) if (t >= TAB[i][0]) { const [t0, f0] = TAB[i - 1], [t1, f1] = TAB[i]; return f0 + (f1 - f0) * (t - t0) / (t1 - t0); } return TAB[TAB.length - 1][1]; };
const pull = F.refine((f, p) => (f === 1 ? clone(ext[0].pose) : F.strip(key(TILT_B + (TILT0 - TILT_B) * f, flexAt(TILT_B + (TILT0 - TILT_B) * f), p || ext[0].pose))), 12, GW, contacts, { from: -1 });   // f 0 = deepest, 1 = over the face
const poses = { top: ext[ext.length - 1].pose, bent: ext[0].pose, deep: pull[0].pose };
const keyframes = [{ t: 0, pose: 'top' }, { t: ph.setup[1], pose: 'top' }];
const ease = (u) => u * u * (3 - 2 * u);
const seg = (list, name, a, b, rev) => { const n = list.length - 1; for (let i = 1; i < n; i++) { const k = list[rev ? n - i : i]; poses[`${name}${i}`] = k.pose; const u = rev ? 1 - k.f : k.f; keyframes.push({ t: +(a + (b - a) * ease(u)).toFixed(3), pose: `${name}${i}` }); } };
seg(ext, 'e', ph.lower[0], ph.lower[1], true); keyframes.push({ t: ph.lower[1], pose: 'bent' });
seg(pull, 'p', ph.pullover[0], ph.pullover[1], true); keyframes.push({ t: ph.pullover[1], pose: 'deep' });
// the return replays the pullover keys (same poses, forward order); the press replays the extension keys
{ const n = pull.length - 1; for (let i = 1; i < n; i++) keyframes.push({ t: +(ph.return[0] + (ph.return[1] - ph.return[0]) * ease(pull[i].f)).toFixed(3), pose: `p${n - i}` }); }
keyframes.push({ t: ph.return[1], pose: 'bent' });
{ const n = ext.length - 1; for (let i = 1; i < n; i++) keyframes.push({ t: +(ph.press[0] + (ph.press[1] - ph.press[0]) * ease(ext[i].f)).toFixed(3), pose: `e${n - i}` }); }
keyframes.push({ t: ph.press[1], pose: 'top' }, { t: D, pose: 'top' });
keyframes.sort((a, b) => a.t - b.t);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [B.prop, BB.barbellProp()];
let head = { d: 1e9 }, gripErr = 0, bench = 1e9;
for (const k of [...ext, ...pull]) gripErr = Math.max(gripErr, F.widthErr(k.pose, contacts, GW));
const sw = BB.sweep(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => { const h = F.clearHead(W); if (h.d < head.d) head = { d: +h.d.toFixed(2), id: h.id, t: +t.toFixed(2) }; bench = Math.min(bench, benchClear(W)); } });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bent, contacts), Wd = L.fk(poses.deep, contacts), bd = EQ.barAt(Wd, BB.GRIP);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Grip width', 'setup', `${GW} cm between the handle centres`); set('Grip width', 'peak', `Constant (${sw.width[0]}-${sw.width[1]} cm over the loop)`);
set('Elbow flexion', 'setup', `${d(BB.elbowOf(Wt, 'r'))} at the top`); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wb, 'r'))} in the extension, ${d(BB.elbowOf(Wd, 'r'))} at the deepest pullover point`);
set('Upper arm angle', 'setup', `${d(-TILT0)} back from vertical during the extension`); set('Upper arm angle', 'peak', `${d(-TILT_B)} back from vertical at the deepest pullover point`);
set('Bar clearance', 'setup', `${head.d} cm from the head shapes at the closest`); set('Bar clearance', 'peak', `Deepest point: bar ${r1(S[0] - bd.c[0])} cm beyond the shoulder joints toward the head, ${r1(bd.c[1] - B.top)} cm relative to the bench top`);
set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', `Top ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.lower[1] - ph.lower[0])} s elbows bend, ${r1(ph.pullover[1] - ph.pullover[0])} s pullover, ${r1(ph.return[1] - ph.return[0])} s pull back, ${r1(ph.press[1] - ph.press[0])} s press`);
const pk = M.fitMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  flexB ${FLEX_B} tiltB ${TILT_B} keys ${ext.length}+${pull.length} trunk ${r1(pk)}\n  sweep ${JSON.stringify(sw)} head ${JSON.stringify(head)} bench ${r1(bench)} keyWidthErr ${gripErr.toFixed(2)}`);
K.fail(meta.exercise.id, [[sw.widthRange <= 1.0 && gripErr <= 0.5, 'hands off the bar'], [sw.barFloor >= 0 && sw.barBody >= 0 && head.d >= 2, `bar into the body/head ${sw.barBody} ${JSON.stringify(head)}`], [bench >= 0, 'bar through the bench'], [sw.slide <= 0.05, 'feet slide'], [TILT_B <= -40, `pullover too shallow ${TILT_B}`]]);
