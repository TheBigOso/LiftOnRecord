// Dumbbell Single Power Clean: one dumbbell in the right hand on
// the floor beside the right foot (neutral grip), feet hip width, the left arm relaxed beside the body. From a flat-back
// squat-hinge start, push the floor away so the dumbbell passes the knee with the trunk angle held, extend hips, knees and
// ankles explosively (heels rise, shrug), pull the right elbow high and out, turn it under and catch the dumbbell on the
// right shoulder in a quarter squat. Stand tall, then lower to the side and set the dumbbell back on the floor. The clean
// keys are the two-dumbbell power clean's (author-dumbbell-power-clean.js, b4-power) with the right arm only (as
// author-dumbbell-single-arm-clean-and-press.js). Authored with the right arm (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const H = require('./families/hips');
const meta = require('./meta/dumbbell-single-power-clean.json');

const F = P.makeFamily({ toe: 10, half: 12 });
// knees track a little out over the toes at the floor (IK pole turned out), which also keeps the hips inside the rig's
// flexion range
const POLE = +(process.env.POLE ?? 0.6);
for (const c of F.contacts) c.pole = [1, 0, (c.id.endsWith('_r') ? 1 : -1) * POLE];
const Bd = P.cleanBodies(F), A = Object.assign({}, P.CLEAN_ARMS);
Object.assign(A, { stand: P.hangKey(1, 8, 5) });
const OUT = +(process.env.OUT ?? 12), FLOOR = +(process.env.DBF ?? 4.3), KNEE_F = +(process.env.KF ?? 110);
const flat = Bd.stand.feet;
A.floor = P.hangKey(0, OUT, 4); A.knee = P.hangKey(0, OUT, 4);
// start: the trunk pitch that sets the dumbbell plates FLOOR cm above the floor with the knees at KNEE_F (the rig hand
// shape is an open hand reaching about 4 cm past the plates of a gripped dumbbell, so the plates sit that high for the
// hand shape to stay on the floor)
const floorCfg = (pitch) => ({ feet: flat, knee: KNEE_F, pitch, shX: 9, spine: { l5: -2, t12: +(process.env.T12 ?? 4), t6: +(process.env.T6 ?? 5) }, sc: { protract: 10, elevate: -9 }, neck: [-14, -12] });
let pa = -20, pb = -85;
for (let i = 0; i < 20; i++) { const pm = (pa + pb) / 2, q = P.handArm(P.body(F, floorCfg(pm)), A.floor, {}); if (P.B.dbFloor(L.fk(q, F.contacts), 'r') > FLOOR) pa = pm; else pb = pm; }
Bd.floor = floorCfg(r1((pa + pb) / 2));
Bd.knee = { feet: flat, knee: 42, shX: 9, pitch: r1(Bd.floor.pitch * 0.95), spine: { l5: -3, t12: 0, t6: 1 }, sc: { protract: 7, elevate: -5 }, neck: [-10, -8] };
const K = (name, t, n) => ({ name, t, cfg: Bd[name], arm: A[name], n });
const keys = [K('floor', 0), { same: 'floor', t: 0.5 }, K('knee', 1.05, 1), K('hang', 1.25), K('ext', 1.42, 2), K('pull', 1.55, 2), K('turn', 1.66, 1), K('catch', 1.77, 1), K('absorb', 1.95),
  K('rise', 2.4), K('rack', 2.85), { same: 'rack', t: 3.2 }, K('low1', 3.55, 1), K('low2', 3.9, 1), { ref: 'knee', t: 4.45, n: 1 }, { ref: 'floor', t: 4.9, n: 1 }, { same: 'floor', t: 5.6 }];
const { poses, keyframes, err } = P.chain(F, keys, { both: false });
// free left arm relaxed beside the body (fixed channels: it follows the trunk through the hinge and the catch)
for (const n in poses) { const sc = poses[n].ch.sc_r; poses[n].ch.sc_l = { protract: 2, elevate: Math.min(4, sc.elevate) }; poses[n].ch.shoulder_l = { plane: 40, elev: 12, axial: 0 }; poses[n].ch.elbow_l = { flex: 16 }; poses[n].ch.wrist_l = { pron: 70, flex: 0, dev: 0 }; }
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [P.B.heldProp('r')];
const held = [{ side: 'r', grip: 'handle' }];
const rep = P.B.sweep(ex, { held });
const jump = P.jumps(ex);
const W = (n) => L.fk(poses[n], F.contacts), set = H.setKin(ex);
const Wf = W('floor'), Wk = W('knee'), Wc = W('absorb');
set('Start position', 'setup', `Knees ≈${Math.round(P.kneeOf(Wf, 'r'))}°, hip flexion ≈${Math.round(poses.floor.ch.hip_r.flex)}°, trunk ≈${Math.round(P.trunkLean(Wf))}° forward, hips ${r1(Wf.pelvis.p[1])} cm high (shoulders ${r1(Wf.shoulder_r.p[1])} cm)`);
set('Start position', 'peak', `Dumbbell ${r1(P.B.dbFloor(Wf, 'r'))} cm off the floor beside the right foot (rig estimate)`);
set('First pull', 'setup', `Trunk ≈${Math.round(P.trunkLean(Wf))}° at the start`); set('First pull', 'peak', `≈${Math.round(P.trunkLean(Wk))}° as the dumbbell passes the knee (knees ≈${Math.round(P.kneeOf(Wk, 'r'))}°)`);
set('Catch', 'setup', `Knees ≈${Math.round(P.kneeOf(Wc, 'r'))}°, trunk ≈${Math.round(P.trunkLean(Wc))}° forward`); set('Catch', 'peak', `Dumbbell on the right shoulder, elbow ≈${Math.round(P.B.elbowOf(Wc, 'r'))}°`);
set('Tempo', 'setup', '0.5 s set, 0.55 s first pull to the knees'); set('Tempo', 'peak', '0.5 s second pull and turnover, 0.2 s absorb, 0.9 s stand, 0.35 s hold, 1.7 s back to the floor, 0.7 s reset');
let kneeMax = 0; for (const n in poses) kneeMax = Math.max(kneeMax, P.kneeOf(W(n), 'r'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(kneeMax - 3), max: Math.ceil(kneeMax + 3) };
L.write(ex);
console.log(`Dumbbell Single Power Clean: wrote ${L.write(ex)}\n  start pitch ${Bd.floor.pitch}; err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)} jump ${JSON.stringify(jump)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
// rig shapes: racked dumbbells rest on the deltoids (rig v2 shapes match the drawn body)
if (rep.dbFloor < 0 || rep.dbBody < -3) { console.error('FAIL: dumbbell through the floor or the body'); process.exitCode = 1; }
