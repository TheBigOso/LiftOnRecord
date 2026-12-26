// Stick Standing Front Raise: standing tall, feet hip width
// (planted), knees soft, a light stick (dowel) held in both hands in front of the thighs with an overhand grip, hands about
// shoulder width. Straight arms (soft, fixed elbows) raise the stick forward to just above shoulder height, short pause,
// slow lowering. Bilateral. The stick centre travels on a circle about the shoulder line in the mid-sagittal plane; both
// hands are solved onto it with B.twoGrip (grip points a constant width apart, handle axes along the stick, palms back
// at the thighs turning to palms down at the top). Gear: held 'stick' (src/gear/b7-31-stick.js).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b7-31');
const meta = require('./families/b7-31-meta').write('stick-standing-front-raise');
const ID = meta.exercise.id;

const base = B.F.standing({ stance: 12, knee: 6 });
const E0 = 14, E1 = 100, N = 8, FLEX = 8;
// reference straight arm (plane 90, elev 90): grip radius in the sagittal plane and the grip half-width
const ref = clone(base.pose); ref.ch.shoulder_r = { plane: 88, elev: 90, axial: 0 }; ref.ch.elbow_r = { flex: FLEX }; ref.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; ref.ch.sc_r = { protract: 4, elevate: 4 };
const Wr = L.fk(ref, base.contacts), gR = B.EQ.gripPoint(Wr, 'r').p, S = Wr.shoulder_r.p;
const HW = 22, REACH = V.len(V.sub(gR, S)), RAD = Math.sqrt(REACH * REACH - (HW - S[2]) ** 2) - 0.5;
const stickAt = (e) => { const a = e * B.D2R; return [S[0] + RAD * Math.sin(a), S[1] - RAD * Math.cos(a), 0]; };
const poses = {}, err = {};
let prev = null;
B.fsOf(N).forEach((f, i) => {
  const e = E0 + (E1 - E0) * f, a = e * B.D2R, c = stickAt(e), palm = [-Math.cos(a), -Math.sin(a), 0];
  const p = clone(base.pose); p.ch.sc_r = { protract: r1(2 + 3 * f), elevate: r1(6 * f * f) }; p.ch.sc_l = clone(p.ch.sc_r);
  const q = B.twoGrip(p, { r: { g: V.add(c, [0, 0, HW]), axis: [0, 0, 1], palm }, l: { g: V.add(c, [0, 0, -HW]), axis: [0, 0, 1], palm } }, { guess: prev, seeds: [[80, 20, 0, 10, 90], [70, 15, -20, 10, 60]], contacts: base.contacts });
  err[`k${i}`] = q.__err; delete q.__err; delete q.__cost; poses[`k${i}`] = q; prev = q;
});
B.unwrapKeys(poses, Object.keys(poses));
const ex = B.H.module_(meta, base.contacts, poses, B.raiseFrames(meta, N));
const stick = B.stickProp({ length: 120 });
ex.props = [stick];
const W0 = L.fk(poses.k0, base.contacts), W1 = L.fk(poses[`k${N}`], base.contacts);
B.kin(ex, {
  'Shoulder flexion': [`${B.deg(B.humElev(W0))} (stick at the thighs)`, `${B.deg(B.humElev(W1))} (stick just above shoulder height)`],
  Grip: [`Overhand, ${r1(2 * HW)} cm between the grip points`, 'Unchanged (palms turn from facing back to facing down)'],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), B.deg(B.elbowAng(W1))],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Pause 0.6 s at the thighs', '1.6 s up, 0.4 s pause, 2.0 s down'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { geom: (W) => B.stickGeom(W, stick), log: { err, RAD: r1(RAD), HW } });
