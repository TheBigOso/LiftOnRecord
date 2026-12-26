// Weighted Plate Side Twist from Squat: feet a little wider than
// the hips (planted), a 40 cm weight plate held by the rim at 3 and 9 o'clock in front of the chest. Squat down with the
// plate at the chest; drive up while turning the hips and trunk to the right and pushing the plate out to the right at
// shoulder height with long arms; back down into the squat, plate to the chest; drive up turning to the left; stand.
// Bilateral (both sides in the loop). Standing body from build/families/b7-16.js standBody (squat depth by bisection,
// pelvis yaw and trunk twist); both hands solved onto the plate rim with b7-31 twoGrip (family b8-23 plateAt2).
const L = require('./lib');
const { V, r1, clone } = L;
const B7 = require('./families/b7-16');
const { H } = B7;
const B = require('./families/b7-31');
const P8 = require('./families/b8-23');
const meta = require('./families/b8-23-meta').write('weighted-plate-side-twist-from-squat');
const ID = meta.exercise.id, D = 40, opt = { two: true, D, thick: 4 };

const S = B7.standBody({ half: 20, toe: 12 });
function bodyAt(o) {
  let a = 40, b = 95; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (H.kneeOf(L.fk(S.body(Object.assign({}, o, { y: m })), S.contacts), 'r') > o.knee) a = m; else b = m; }
  return S.body(Object.assign({}, o, { y: r1((a + b) / 2) }));
}
// squat: plate at the chest (elbows bent); turn: standing, trunk and pelvis turned, plate out at shoulder height
const K = {
  stand: { knee: 6, hinge: 2, x: 0, twist: 0, yaw: 0, e: +(process.env.ES || 78), radAdj: -34, az: 0 },
  squat: { knee: 95, hinge: 30, spine: 4, x: -10, twist: 0, yaw: 0, e: +(process.env.EQ || 60), radAdj: -30, az: 0, neck: -10 },
  right: { knee: 10, hinge: 4, x: 0, twist: -32, yaw: -22, e: 92, radAdj: -3, az: -58, neckRot: -20 },
  left: { knee: 10, hinge: 4, x: 0, twist: 32, yaw: 22, e: 92, radAdj: -3, az: 58, neckRot: 20 },
};
let prev = null;
function poseFn(o) {
  const b = bodyAt(o); b.ch.sc_r = { protract: r1(4 + 6 * (1 - Math.min(1, -o.radAdj / 36))), elevate: 2 }; b.ch.sc_l = clone(b.ch.sc_r);
  const q = P8.plateAt2(b, S.contacts, { e: o.e, az: o.az, radAdj: o.radAdj, D, prev, flex: 10 });
  prev = q; return q;
}
const P = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const plan = [['stand', 'squat', P.squat1.start, P.squat1.end, 5], ['squat', 'right', P.twistR.start, P.twistR.end, 6], ['right', 'squat', P.squat2.start, P.squat2.end, 6], ['squat', 'left', P.twistL.start, P.twistL.end, 6], ['left', 'stand', P.reset.start, P.reset.end - 0.2, 5]];
const { poses, keyframes, err } = B7.seq(B7.samples(K, 'stand', P.setup.end, plan, meta.timeline.duration), poseFn);
B.unwrapKeys(poses, Object.keys(poses));
const ex = H.module_(meta, S.contacts, poses, keyframes);
ex.props = [B.GB.plateProp(opt)];
const shLine = (W) => Math.atan2(-(W.shoulder_r.p[0] - W.shoulder_l.p[0]), W.shoulder_r.p[2] - W.shoulder_l.p[2]) * 180 / Math.PI;
const Wq = L.fk(poses.squat, S.contacts), Wr = L.fk(poses.right, S.contacts);
B.kin(ex, {
  'Knee flexion': [`≈${Math.round(H.kneeOf(L.fk(poses.stand, S.contacts), 'r'))}° standing`, `≈${Math.round(H.kneeOf(Wq, 'r'))}° in the squat`],
  'Trunk rotation': ['Square', `Shoulders turned ≈${Math.round(Math.abs(shLine(Wr)))}° to each side at the top`],
  Plate: [`${D} cm plate at the rim in front of the chest`, `Out at ${Math.round(B.GB.plateAt(Wr, opt).c[1])} cm high with long arms in the turn`],
  Tempo: ['Hold 0.5 s', '1 s down, 1 s up and turn, each side'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { geom: (W) => ({ caps: [], discs: [B.GB.plateAt(W, opt)] }), skip: /^(hand|thumb)_/, probe: B.armProbe(), extra: [err > 1 && `grip miss ${err}`], log: { err } });
