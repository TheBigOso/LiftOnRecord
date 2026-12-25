// Kettlebell Side Plank Reach Through:
// the forearm side plank of author-side-plank.js (right forearm and both feet planted; its setup, lift and hold
// keys are reused from src/exercises/side-plank.json, so that author must run first), with a kettlebell held straight up in the left
// (top) hand (grip 'handle', the bell past the knuckles). Lift the hips with the bell pointed at the ceiling, then turn the chest
// toward the floor (spine rotation) and thread the bell under the body behind the support arm, turn back open, twice, and
// lower. The left arm is solved to targets on an arc (b6-12 leftTo); the planted forearm and feet keep their IK targets.
const L = require('./lib');
const { V, r1, clone } = L;
const T = require('./families/b7-10');
const SP = require('../src/exercises/side-plank.json');
const meta = require('./meta/kettlebell-side-plank-reach-through.json');

const contacts = SP.contacts, hold = SP.poses.hold;
const ROT = +(process.env.ROT ?? -30), SGN = Math.sign(ROT);
const slerpV = (a, b, f) => { a = V.norm(a); b = V.norm(b); const d = Math.max(-1, Math.min(1, V.dot(a, b))), th = Math.acos(d); if (th < 1e-4) return a; const s = Math.sin(th); return V.norm(V.add(V.scale(a, Math.sin((1 - f) * th) / s), V.scale(b, Math.sin(f * th) / s))); };
const W0 = L.fk(hold, contacts);
const UNDER = V.norm([+(process.env.UX ?? 0.05), -1, +(process.env.UZ ?? 0.1)]), UP = [0, 1, 0];
let g = [90, 120, 0];
// f: 0 = arm up (chest square), 1 = threaded under (chest turned to the floor)
function key(f, { up = 1 } = {}) {
  const p = clone(hold), rot = ROT * f;
  p.ch.spine_l5 = Object.assign({}, p.ch.spine_l5, { rot: r1(rot * 0.1) }); p.ch.spine_t12 = Object.assign({}, p.ch.spine_t12, { rot: r1(rot * 0.45) }); p.ch.spine_t6 = Object.assign({}, p.ch.spine_t6, { rot: r1(rot * 0.45) });
  p.ch.neck_c7 = { rot: r1(rot * 0.4), flex: 0 };
  p.ch.sc_l = { protract: r1(4 + 18 * f), elevate: 0 };
  const W = L.fk(p, contacts), S = W.shoulder_l.p;
  const d = slerpV(UP, UNDER, f * +(process.env.ARC ?? 0.8)), reach = L.reach(6) * (1 - 0.18 * f);
  const q = T.X.leftTo(p, V.add(S, V.scale(d, reach)), g, { wrist: { pron: 0, flex: 0, dev: 0 } });
  g = [q.ch.shoulder_l.plane, q.ch.shoulder_l.elev, q.ch.shoulder_l.axial];
  return q;
}
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = { setup: SP.poses.setup, hold };
for (let i = 1; i <= 13; i++) poses[`lift${i}`] = SP.poses[`lift${i}`];
FS.forEach((f, i) => { poses[`t${i}`] = key(f); });
poses.deep = key(1.03);
// the bell is held straight up from the start (setup and lift keys carry the 'up' arm), so it never rests on the body
for (const k of ['setup', 'hold', ...Array.from({ length: 13 }, (_, i) => `lift${i + 1}`)]) { poses[k] = clone(poses[k]); for (const j of ['shoulder_l', 'elbow_l', 'wrist_l', 'sc_l']) poses[k].ch[j] = clone(poses.t0.ch[j]); }
// from the hand on the hip to straight up: blend the hold's left arm channels to the 'up' key in a few steps
const blend = (a, b, f) => { const q = clone(a); for (const j of ['shoulder_l', 'elbow_l', 'wrist_l', 'sc_l']) for (const c in b.ch[j]) q.ch[j][c] = r1((a.ch[j][c] ?? 0) + (b.ch[j][c] - (a.ch[j][c] ?? 0)) * f); return q; };
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration, N = FS.length - 1;
const spread = (names, t0, t1) => names.map((n, i) => ({ t: +(t0 + (t1 - t0) * (i + 1) / names.length).toFixed(3), pose: n }));
const down = FS.slice(1).map((_, i) => `t${i + 1}`), upk = FS.slice(0, N).map((_, i) => `t${N - 1 - i}`);
const liftUp = Array.from({ length: 13 }, (_, i) => `lift${i + 1}`);
const keyframes = [{ t: 0, pose: 'setup' }, { t: 1, pose: 'setup' }, ...spread([...liftUp, 'hold'], 1, 2.2), { t: 3.0, pose: 't0' },
  ...spread([...down, 'deep'], 3.0, 4.6), ...spread([...down.slice().reverse(), 't0'], 4.6, 6.0), ...spread([...down, 'deep'], 6.0, 7.6), ...spread([...down.slice().reverse(), 't0'], 7.6, 8.4),
  { t: 8.8, pose: 'hold' }, ...spread([...liftUp.slice().reverse(), 'setup'], 8.8, 10.0), { t: D, pose: 'setup' }];
for (let i = 1; i < keyframes.length; i++) if (keyframes[i].t <= keyframes[i - 1].t) keyframes[i].t = +(keyframes[i - 1].t + 0.01).toFixed(3);
const ex = T.finishRef(T.modOf(meta, contacts, poses, keyframes, [(process.env.GRIP === 'rack' ? T.kbRack : T.kbHand)('l')]));
ex.checks.plantedContacts = SP.checks.plantedContacts;
const sc = T.holdScan(ex, [{ type: process.env.GRIP === 'rack' ? 'rack' : 'handle', side: 'l' }]);
const Wd = L.fk(poses.deep, contacts), Wu = L.fk(poses.t0, contacts), set = T.setKin(ex);
const lowHand = Wd.wrist_l.p;
set('Body line', 'setup', 'Hips on the mat'); set('Body line', 'peak', 'Hips lifted into one line through the reaches (side plank hold)');
set('Elbow position', 'setup', 'Under the shoulder'); set('Elbow position', 'peak', 'Unchanged (planted)');
set('Elbow flexion', 'setup', 'Support elbow about 90°'); set('Elbow flexion', 'peak', 'Unchanged');
set('Pelvis lift', 'setup', 'On the mat'); set('Pelvis lift', 'peak', `${r1(W0.pelvis.p[1])} cm up in the hold`);
set('Trunk lateral bend', 'setup', 'Side-bent toward the ceiling with the hips down'); set('Trunk lateral bend', 'peak', 'Straight in the hold');
set('Reach through', 'setup', `Bell straight up, hand ${r1(Wu.wrist_l.p[1])} cm up`); set('Reach through', 'peak', `Chest turned ≈${Math.abs(Math.round(ROT * 1.03))}° toward the floor, hand ${r1(lowHand[1])} cm up under the body`);
set('Tempo', 'setup', 'Rest 1 s'); set('Tempo', 'peak', '1.2 s lift, 0.8 s hold, 1.6 s reach through, 1.4 s back up (twice), 1.2 s down');
delete ex.checks.measure;
console.log(`Kettlebell Side Plank Reach Through: wrote ${L.write(ex)} under hand ${lowHand.map(r1)} up hand ${Wu.wrist_l.p.map(r1)}\n  ${JSON.stringify(sc)}`);
T.gate('kettlebell-side-plank-reach-through', sc, { maxJump: 14 });
