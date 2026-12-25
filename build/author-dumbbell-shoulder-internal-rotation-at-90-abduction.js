// Dumbbell Shoulder Internal Rotation at 90 Abduction:
// lying on the back on a mat, knees bent and feet flat (planted leg contacts). The right upper arm
// rests on the floor straight out to the side (90 degrees from the trunk) with the elbow bent 90 degrees, a light dumbbell
// in the hand (neutral grip). The forearm starts rotated back toward the head (external rotation, dumbbell just off the
// floor) and turns up about the upper arm (humeral internal rotation against gravity) until it points straight up and a
// little past toward the feet, then lowers slowly back. Only the humerus rotates: the elbow stays on its floor point
// (each key solved with the elbow pinned and the wrist on its circle about the upper arm). The left arm rests on the mat.
// Floor base from b4-floorpush.js (lieFloor). Authored right (the player mirrors), one dumbbell (handle grip).
const L = require('./lib');
const { V, R, r1, clone } = L;
const FP = require('./families/b4-floorpush');
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const B = require('./families/b3-back');
const S5 = require('./families/b5-bbsquat');
const P8 = require('./families/b8-16');
const meta = require('./meta/dumbbell-shoulder-internal-rotation-at-90-abduction.json');

const ENV = (k, d) => +(process.env[k] ?? d);
const { base: b0, contacts } = FP.lieFloor();
const base = clone(b0);
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
const UA = V.len(L.rig.byId.elbow_r.offset), FA = V.len(L.rig.byId.wrist_r.offset);
// head direction along the body (lying: the trunk line from the pelvis to the neck, flattened)
const up = [0, 1, 0], headDir = V.norm([W0.neck_c7.p[0] - W0.pelvis.p[0], 0, W0.neck_c7.p[2] - W0.pelvis.p[2]]);
// upper arm straight out to the side (shoulder plane 0 = frontal plane, elevation ELEV) resting on the mat, elbow 90; the
// forearm angle is the humeral axial rotation alone, so the elbow cannot move (sign found from the head direction)
const ELEV = ENV('ELEV', 96);
const arm = (axial) => { const q = clone(base); q.ch.shoulder_r = { plane: 0, elev: ELEV, axial: r1(axial) }; q.ch.elbow_r = { flex: 90 }; q.ch.wrist_r = { pron: ENV('PRON', 90), flex: 0, dev: 0 }; return q; };
const SGN = (() => { const W = L.fk(arm(30), contacts); return V.dot(V.sub(W.wrist_r.p, W.elbow_r.p), headDir) > 0 ? 1 : -1; })();
const AX0 = (() => { let a = -60, b = 60; const f = (x) => { const W = L.fk(arm(x), contacts); return V.dot(V.sub(W.wrist_r.p, W.elbow_r.p), headDir); }; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if ((f(m) > 0) === (SGN > 0)) b = m; else a = m; } return (a + b) / 2; })();
function key(phi) { return { q: arm(AX0 + SGN * phi), err: 0 }; }
const PHI0 = ENV('P0', 72), PHI1 = ENV('P1', -15);
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1];
const poses = {}, errs = [];
FS.forEach((f, i) => { const k = key(PHI0 + (PHI1 - PHI0) * f); poses[`r${i}`] = k.q; errs.push(+k.err.toFixed(2)); });
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const N = FS.length - 1, ease = (u) => u * u * (3 - 2 * u);
const kl = [[0, 'r0'], [T.setup[1], 'r0']];
FS.forEach((f, i) => { if (i) kl.push([T.rotate[0] + (T.rotate[1] - T.rotate[0]) * ease(f), `r${i}`]); });
kl.push([T.top[1], `r${N}`]);
for (let i = N - 1; i >= 0; i--) kl.push([T.lower[0] + (T.lower[1] - T.lower[0]) * ease(1 - FS[i]), `r${i}`]);
kl.push([D, 'r0']);
const ex = P8.unwrapKeys(H.module_(meta, contacts, poses, P8.kf(kl)));
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [183, 0.6, 61] }, B.heldProp('r', 'handle', [26, 10, 10])];
const rep = K.scanHeld(ex, [{ side: 'r', grip: 'handle', size: { length: 26, diameter: 10 } }]);
const lim = S5.limits(ex);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
const Wa = L.fk(poses.r0, contacts), Wb = L.fk(poses[`r${N}`], contacts);
const abd = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Shoulder abduction', 'setup', `Upper arm ${d(abd(Wa))} from the trunk line, resting on the mat`); set('Shoulder abduction', 'peak', `Unchanged (${d(abd(Wb))}); the elbow stays on its floor point`);
set('Elbow flexion', 'setup', d(B.elbowOf(Wa, 'r'))); set('Elbow flexion', 'peak', `${d(B.elbowOf(Wb, 'r'))} (held)`);
set('Rotation', 'setup', `Forearm ${PHI0}° back from vertical toward the head (external rotation)`); set('Rotation', 'peak', `${-PHI1}° past vertical toward the feet: about ${PHI0 - PHI1}° of internal rotation`);
set('Tempo', 'setup', `Start ${T.setup[1]} s`); set('Tempo', 'peak', `${r1(T.rotate[1] - T.rotate[0])} s up, ${r1(T.top[1] - T.top[0])} s hold, ${r1(T.lower[1] - T.lower[0])} s down`);
console.log(`Dumbbell Shoulder Internal Rotation at 90 Abduction: wrote ${L.write(ex)}\n  errs ${errs} lim ${JSON.stringify(lim)}\n  scan ${JSON.stringify({ floor: rep.floor, slide: rep.slide, dbFloor: rep.dbFloor, clear: rep.clear, jump: rep.jump })}`);
const fails = [];
if (Math.max(...errs) > 0.8) fails.push(`arm keys not solved (${Math.max(...errs)} cm)`);
if (Object.keys(lim).length) fails.push(`joint limits ${JSON.stringify(lim)}`);
if (rep.floor < -0.5) fails.push(`below the floor (${rep.floor})`);
if (rep.slide > 0.05) fails.push('feet slide');
if (rep.dbFloor != null && rep.dbFloor < 0) fails.push(`dumbbell through the floor (${rep.dbFloor})`);
if (fails.length) { console.error(`FAIL dumbbell-shoulder-internal-rotation-at-90-abduction: ${fails.join('; ')}`); process.exitCode = 1; }
