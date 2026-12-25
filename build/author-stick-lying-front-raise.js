// Stick Lying Front Raise: lying on the back on a mat, knees
// bent and feet flat (planted), a light stick held in both hands with an overhand grip about shoulder width, resting on
// the thighs with straight arms. The straight arms raise the stick up over the chest and on overhead toward the floor
// behind the head (full shoulder flexion), pause, and bring it back to the thighs. Bilateral. The stick centre travels on a
// circle about the shoulder line in the mid-sagittal plane; both hands are solved onto it with B.twoGrip (constant grip
// width, handle axes along the stick, palms facing the thighs -> the feet -> the ceiling). Gear: held 'stick'.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b7-31');
const M = require('./families/b4-core2');
const CA = require('./families/core-a');
const meta = require('./families/b7-31-meta').write('stick-lying-front-raise');
const ID = meta.exercise.id;

const lie0 = M.lie({ kneeFlex: 90, headRest: 'floor' });
const Fp = CA.plantFeet(lie0, 90);
const base = clone(Fp.pose), contacts = Fp.contacts;
base.ch.sc_r = { protract: 2, elevate: 0 }; base.ch.sc_l = { protract: 2, elevate: 0 };
const stick = B.stickProp({ length: 120 });
const FLEX = 8, HW = 22, N = 14;
const ref = clone(base); ref.ch.shoulder_r = { plane: 88, elev: 90, axial: 0 }; ref.ch.elbow_r = { flex: FLEX }; ref.ch.wrist_r = { pron: 90, flex: 0, dev: 0 };
const Wr = L.fk(ref, contacts), S = Wr.shoulder_r.p, REACH = V.len(V.sub(B.EQ.gripPoint(Wr, 'r').p, S));
const RAD = Math.sqrt(REACH * REACH - (HW - S[2]) ** 2) - 0.5;
const keyAt = (e, prev, f = 0) => {
  const p = clone(base); p.ch.sc_r = { protract: r1(2 + 4 * Math.sin(Math.PI * Math.min(1, f * 1.6))), elevate: r1(10 * f * f) }; p.ch.sc_l = clone(p.ch.sc_r);
  const Sk = L.fk(p, contacts).shoulder_r.p, Rk = Math.sqrt(REACH * REACH - (HW - Sk[2]) ** 2) - 0.5;
  const a = e * B.D2R, c = [Sk[0] + Rk * Math.cos(a), Sk[1] + Rk * Math.sin(a), 0], palm = [Math.sin(a), -Math.cos(a), 0];
  const reg = ['r', 'l'].flatMap((s) => [L.obj.reg(`ch.shoulder_${s}.plane`, 85, 0.03), L.obj.reg(`ch.elbow_${s}.flex`, FLEX, 0.02)]);
  return B.twoGrip(p, { r: { g: V.add(c, [0, 0, HW]), axis: [0, 0, 1], palm }, l: { g: V.add(c, [0, 0, -HW]), axis: [0, 0, 1], palm } }, { guess: prev, extra: reg, seeds: [[80, 20, 0, 10, 90], [85, 30, 0, 10, 60]], contacts });
};
// start: the lowest angle at which the stick clears the thighs by about 1 cm
const clr = (e) => B.GB.geomClear(L.fk(keyAt(e, null), contacts), B.stickGeom(L.fk(keyAt(e, null), contacts), stick)).d;
let lo = -10, hi = 40; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (clr(m) < 1) lo = m; else hi = m; }
// end: overhead, the stick about 4 cm above the mat
const lowAt = (e) => { const W = L.fk(keyAt(e, null), contacts); return Math.min(B.GB.geomMinY(B.stickGeom(W, stick)) - 3.5, Math.min(...['upperarm_r', 'forearm_r', 'hand_r', 'biceps_r', 'deltoid_r', 'thumb_r'].map((id) => B.H.bottomOf(W, id))) - 0.4); };
let a = 120, b = 200; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (lowAt(m) > 0) a = m; else b = m; }
const E0 = r1(hi);
let E1 = Math.min(r1(a), 168), poses, err;
const ARMS = ['upperarm', 'forearm', 'hand', 'biceps', 'deltoid', 'thumb'].flatMap((s) => [`${s}_r`, `${s}_l`]);
for (let tries = 0; tries < 12; tries++) {
  poses = {}; err = {}; let prev = null;
  B.fsOf(N).forEach((f, i) => { const q = keyAt(E0 + (E1 - E0) * f, prev, f); err[`k${i}`] = q.__err; delete q.__err; delete q.__cost; poses[`k${i}`] = q; prev = q; });
  const Wn = L.fk(poses[`k${N}`], contacts);
  if (Math.min(...ARMS.map((id) => B.H.bottomOf(Wn, id))) > 0.3) break;
  E1 = r1(E1 - 3);
}
B.unwrapKeys(poses, Object.keys(poses));
const ex = B.H.module_(meta, contacts, poses, B.raiseFrames(meta, N));
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 70] }, stick];
const W0 = L.fk(poses.k0, contacts), W1 = L.fk(poses[`k${N}`], contacts);
B.kin(ex, {
  'Shoulder flexion': [`${B.deg(B.humElev(W0))} (stick on the thighs)`, `${B.deg(B.humElev(W1))} (overhead, stick ${r1(B.GB.geomMinY(B.stickGeom(W1, stick)))} cm above the floor)`],
  Grip: [`Overhand, ${2 * HW} cm between the grip points`, 'Unchanged'],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), B.deg(B.elbowAng(W1))],
  Back: ['Lying on the back, knees bent 90 degrees, feet flat', 'Unchanged'],
  Tempo: ['Pause 0.6 s on the thighs', '2.0 s over, 0.5 s hold, 2.0 s back'],
});
B.fitMeasure(ex, 4);
B.finish2(ID, ex, { geom: (W) => B.stickGeom(W, stick), log: { err, E0, E1, RAD: r1(RAD) } });
