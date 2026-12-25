// Barbell Pendlay Row from Deficit:
// a Pendlay row standing on a 5 cm platform (60 cm wide, between the plates), so the bar starts lower relative to
// the feet. Feet about hip width, toes out 8 degrees, planted on the platform; knees bent, hips hinged until the trunk is
// close to level with a flat back; overhand grip a little wider than the shoulders (56 cm between the handle centres).
// Every rep starts with the plates dead on the floor: the bar is pulled explosively from straight arms to the lower chest /
// upper belly with the elbows driving back, the trunk staying still, then lowered under control until the plates are back
// on the floor; reset. The hinge (b3-back.js hinge with the feet on the platform, balanced over mid-foot with the bar) is
// the pelvis pitch that sets the plates on the floor at the chosen knee bend (author-barbell-deadlift-from-deficit.js
// recipe); the row is the b5-bbhinge.js barArms recipe of author-barbell-reverse-grip-bent-over-row.js, overhand, the
// elbows guided back from the start. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const H4 = require('./families/b4-hinges');
const X = require('./families/b5-bbhinge');
const meta = require('./meta/barbell-pendlay-row-from-deficit.json');

const E = (k, v) => +(process.env[k] ?? v);
const GW = 56, KG = 30, MIDFOOT = 5, KNEE = E('KB', 45);
const STEP = { h: E('SH', 5), x0: -16, x1: 30, w: 60 };
const F = makeFamily({ toe: 8, half: 12 });
const feet = { r: { c: 'flat', x: 0, lift: STEP.h }, l: { c: 'flat', x: 0, lift: STEP.h } };
const platform = { id: 'platform', kind: 'box', center: [r1((STEP.x0 + STEP.x1) / 2), 0, 0], size: [STEP.x1 - STEP.x0, STEP.h, STEP.w] };
const st0 = {};
const GUESS = [[60, 20, 30, 5, 150], [80, 40, 0, 5, 100], [40, 10, 20, 5, 160], [0, 10, 0, 5, 90]];
const arms = (p) => { const q = X.hangBar(p, F.contacts, { gw: GW, clear: 1.0, state: st0, guesses: GUESS }); return q; };
const hinge = (pitch) => B.hinge(F, { pitch: r1(pitch), knee: KNEE, feet, spine: { l5: -2, t12: 2, t6: E('T6', 5) }, sc: { protract: E('PRO', 22), elevate: -2 }, kg: KG, midfoot: MIDFOOT, arms });
// the pelvis pitch that sets the plates on the floor
let pa = -40, pb = -100;
for (let i = 0; i < 22; i++) { const pm = (pa + pb) / 2, r = hinge(pm); if (EQ.barMinY(r.W, { grip: BB.GRIP }) > 0.05) pa = pm; else pb = pm; }
const PITCH = r1((pa + pb) / 2), base = hinge(PITCH), P0 = base.pose, C0 = P0.__bar; delete P0.__bar;
const W0 = F.fk(P0);
const inside = V.lerp(W0.pelvis.p, W0.neck_c7.p, E('UP', 0.75));
const C1 = X.touchAlong(W0, [inside[0], inside[1], 0], L.Q.rot(W0.spine_l5.q, [1, 0, 0]), GW / 2 - 6, { margin: 0.8 });
const SC = [{ protract: E('PRO', 22), elevate: -2 }, { protract: -14, elevate: -1 }];
const state = { guess: st0.guess, keep: true };
function at(f) {
  const g = f * f * (3 - 2 * f) * 0.4 + f * 0.6, p = clone(P0);
  p.ch.sc_r = { protract: r1(SC[0].protract + (SC[1].protract - SC[0].protract) * g), elevate: r1(SC[0].elevate + (SC[1].elevate - SC[0].elevate) * g) }; p.ch.sc_l = clone(p.ch.sc_r);
  const c = V.add(V.lerp(C0, C1, g), [3 * Math.sin(Math.PI * g), 0, 0]);
  const W = L.fk(p, F.contacts), El = X.elbowAt(W, E('EU', -18), E('EZ', 12));
  return X.barArms(p, c, GW, { palm: null, thumb: [0, 0, -1], elbow: El, elbowW: 0.15 + 0.65 * g, dirW: 1.0, wristW: 0.3, extra: [(Wq, qq) => [(qq.ch.wrist_r.pron - P0.ch.wrist_r.pron) * 0.05 * (1 - g)]] }, state);
}
const FS = [0, 0.04, 0.08, 0.12, 0.16, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.56, 0.62, 0.7, 0.78, 0.86, 0.93, 1], N = FS.length - 1;
const poses = {};
for (let i = 0; i <= N; i++) poses[`r${i}`] = B.wrapPose(at(FS[i]));
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'r0' }, ...X.eased('r', FS, ph.pull[0], ph.pull[1]), ...X.eased('r', FS, ph.lower[0], ph.lower[1], true), { t: D, pose: 'r0' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [platform, BB.barbellProp()];
const boxes = [H4.boxOB(platform, 'platform')];
const sw = BB.sweep(ex, { fixed: ['ankle_r', 'ankle_l', 'pelvis'], probe: (W, pz, t, o) => { const bc = B.bodyBoxClear(W, boxes, ['foot_r', 'foot_l']); o.bodyBox = Math.min(o.bodyBox ?? 1e9, bc.d); } });
const Wt = F.fk(poses[`r${N}`]), bt = EQ.barAt(Wt, BB.GRIP), plateLow = EQ.barMinY(W0, { grip: BB.GRIP });
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Trunk angle', 'setup', `${d(90 - B.trunkLean(W0))} above level (hip channel ${d(P0.ch.hip_r.flex)}), back flat`); set('Trunk angle', 'peak', 'Unchanged (held still while rowing)');
set('Knee flexion', 'setup', d(B.kneeOf(W0, 'r'))); set('Knee flexion', 'peak', 'Unchanged');
set('Elbow flexion', 'setup', `${d(B.elbowOf(W0, 'r'))}, overhand ${GW} cm grip (handle centres), plates on the floor`); set('Elbow flexion', 'peak', `${d(B.elbowOf(Wt, 'r'))}, bar at the lower chest / upper belly, elbows ${r1(Wt.elbow_r.p[2] - Wt.shoulder_r.p[2])} cm out from the shoulders`);
set('Deficit', 'setup', `Feet on a ${STEP.h} cm platform between the plates; plates on the floor (lowest point ${r1(plateLow)} cm)`); set('Deficit', 'peak', 'Plates back on the floor every rep (dead stop)');
set('Tempo', 'setup', `Dead stop ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.pull[1] - ph.pull[0])} s up (explosive), ${r1(ph.squeeze[1] - ph.squeeze[0])} s touch, ${r1(ph.lower[1] - ph.lower[0])} s down, ${r1(D - ph.lower[1])} s reset on the floor`);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(B.trunkLean(W0) - 4), max: Math.ceil(B.trunkLean(W0) + 4) };
console.log(`Barbell Pendlay Row from Deficit: wrote ${L.write(ex)}\n  pitch ${PITCH} trunk ${r1(90 - B.trunkLean(W0))} above level hip ${P0.ch.hip_r.flex} elbow ${r1(B.elbowOf(W0, 'r'))}->${r1(B.elbowOf(Wt, 'r'))} bar ${C0.map(r1)} -> ${bt.c.map(r1)} plateLow ${r1(plateLow)}\n  sweep ${JSON.stringify(sw)} gripErr ${state.err.toFixed(2)} hangErr ${st0.err.toFixed(2)}`);
const bad = [];
if (sw.widthRange > 1.0 || state.err > 0.5) bad.push('grip width');
if (sw.barFloor < -0.15 || sw.barBody < -0.3) bad.push(`plates through the floor or bar through the body ${JSON.stringify(sw.barBodyAt)}`);
if (sw.slide > 0.05 || sw.drift > 0.05) bad.push('planted feet move');
if (sw.bodyBox < -0.5) bad.push('body into the platform');
if (P0.ch.hip_r.flex > 139) bad.push('hip flexion at the rig limit');
if (bad.length) { console.error(`FAIL barbell-pendlay-row-from-deficit: ${bad.join('; ')}`); process.exitCode = 1; }
