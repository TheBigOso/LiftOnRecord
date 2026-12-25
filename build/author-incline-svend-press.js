// Incline Svend Press: lying back on an adjustable bench inclined
// 35 degrees, feet flat on the floor (planted), one dumbbell held horizontally across the body and squeezed between flat
// palms over the upper chest (two-hand item: attach.with; fingers pointing up and away, elbows out). Squeezing hard, the
// dumbbell presses straight out from the chest (perpendicular to the trunk) until the arms are almost straight, pauses, and
// returns to just above the chest. The load is squeezed between the palms as in author-weighted-lying-svend-press.js (the
// gear-pack plate is held only by its rim). Bilateral and symmetric: the right arm is solved for the dumbbell grip point,
// palm and finger direction (family b7-25 solveKeys), mirrored to the left; incline bench base from b3-chest benchBase.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const S = require('./families/b7-25');
const C = require('./families/b3-chest');
const DB = require('./families/dumbbell');
const M = require('./families/b5-misc');
const Bf = require('./families/b7-31');
const meta = require('./families/b8-23-meta').write('incline-svend-press');
const ID = meta.exercise.id, ANGLE = +(process.env.ANGLE || 35);

const { B, base, contacts } = C.benchBase(ANGLE);
const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p;
const u = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p));
let n = V.norm(V.cross(u, [0, 0, 1])); if (V.dot(n, V.sub(W0.spine_t6.p, [0, 0, 0])) && V.dot(n, [0, 1, 0]) < 0) n = V.scale(n, -1);
const ext = (id) => { const g = L.R.shapeWorld(W0, L.rig.shapes.find((s) => s.id === id)); return V.dot(g.c, n) + (g.axes ? Math.hypot(...g.axes.map((a) => V.dot(a, n))) : g.r ? Math.max(...g.r) : 0); };
const chestN = Math.max(...['chest', 'pecs_r', 'pecs_l', 'ribcage'].filter((id) => L.rig.shapes.some((s) => s.id === id)).map(ext)) - V.dot(Sh, n);
const GZ = 15, REACH = L.reach(12) + 6;
const at = (v, z) => [v[0], v[1], z];
const BOT = at(V.add(V.add(Sh, V.scale(u, -9)), V.scale(n, chestN + 11)), GZ);
const TOP = at(V.add(V.add(Sh, V.scale(u, -4)), V.scale(n, Math.sqrt(REACH ** 2 - (Sh[2] - GZ) ** 2 - 25))), GZ);
const key = (f) => ({ sc: { protract: r1(-2 + 10 * f), elevate: 0 }, r: { at: BOT.map((v, i) => v + (TOP[i] - v) * f), wAt: 2, fing: V.norm(V.add(V.scale(n, 1 - 0.3 * f), V.scale(u, 0.25 - 0.45 * f))), palm: [0, 0, -1], pt: (W) => DB.dumbbellAt(W, 'r').c, axial: 0, seedOnly: true, axialKeep: 0.02, noGrid: f < 1 }, l: 'mirror' });
// solved from the top down so every key stays on the elbows-out branch of the pressed position
const NK = 8, keys = { top: key(1), topHold: key(0.985) }; for (let i = NK - 1; i >= 1; i--) keys[`u${i}`] = key(i / NK); keys.bot = key(0);
const { poses, errs } = S.solveKeys(base, keys, contacts);
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration, mix = (a, b, f) => a + (b - a) * f;
const frames = [[0, 'bot'], [P[0], 'bot']];
for (let i = 1; i < NK; i++) frames.push([mix(P[0], P[1], i / NK), `u${i}`]);
frames.push([P[1], 'top'], [(P[1] + P[2]) / 2, 'topHold'], [P[2], 'top']);
for (let i = NK - 1; i >= 1; i--) frames.push([mix(P[2], P[3], (NK - i) / NK), `u${i}`]);
frames.push([P[3], 'bot'], [D, 'bot']);
let gap = [99, -99], dbc = { d: 1e9 };
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(frames), { props: [B.prop, { id: 'db', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }],
  probe: (W, pz, t) => { const g = M.twoHandDb(W).gripGap; gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; const c = M.twoHandDbClear(W); if (c.d < dbc.d) dbc = { ...c, t: +t.toFixed(2) }; } });
const bs = C.sweep(ex, B, { grips: [], n: 200 });
const Wb = L.fk(poses.bot, contacts), Wt = L.fk(poses.top, contacts);
Bf.kin(ex, {
  Grip: [`Dumbbell between flat palms, grip points ${gap[0].toFixed(1)}-${gap[1].toFixed(1)} cm apart through the loop`, `Unchanged; dumbbell at least ${r1(dbc.d)} cm off the body`],
  'Elbow flexion': [`≈${Math.round(L.R.measures(Wb).elbowR)}° at the chest`, `≈${Math.round(L.R.measures(Wt).elbowR)}° at the end of the press`],
  'Bench angle': [`Back pad ${ANGLE}° from horizontal`, `Hands travel ${r1(V.len(V.sub(Wt.wrist_r.p, Wb.wrist_r.p)))} cm out from the chest`],
  Tempo: ['Hold 0.8 s', '1.5 s out, 0.9 s squeeze, 1.5 s back'],
});
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs)} gripGap ${gap.map((v) => v.toFixed(2))} dbClear ${JSON.stringify(dbc)} bench ${JSON.stringify(bs)}`);
if (gap[1] - gap[0] > 1.5) { console.error('FAIL: grip width changes'); process.exitCode = 1; }
if (dbc.d < -0.3) { console.error('FAIL: dumbbell passes into the body'); process.exitCode = 1; }
if (bs.bodyBench > 2.5) { console.error('FAIL: body into the bench'); process.exitCode = 1; }
if (process.env.DBG) for (const [k, p] of Object.entries(poses)) { const W = L.fk(p, contacts); console.log(k, M.twoHandDb(W).gripGap.toFixed(2), JSON.stringify(p.ch.wrist_r), JSON.stringify(p.ch.shoulder_r)); }
