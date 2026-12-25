// Dumbbell Bent Over Reverse Fly to Hammer Curl: bent-over
// standing form as the rear delt fly (feet hip width and planted, knees soft, hip hinge with a flat back, trunk about 17
// degrees above horizontal), dumbbells hanging under the shoulders with the palms facing in. Each rep: a reverse fly (the
// arms sweep out to the sides with soft elbows to about level with the back, shoulder blades squeezing; slow lowering),
// then a hammer curl in the same hinge (upper arms hang still, the forearms curl the dumbbells toward the shoulders with
// the palms facing in; slow lowering). Bilateral (right arm keyed, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-bent-over-reverse-fly-to-hammer-curl.json');
const ID = meta.exercise.id;

const TRUNK = 17;
const base = F.hinge({ stance: 13, knee: 24, trunk: TRUNK });
const PLANE0 = 86, PLANE1 = -4, ELEV0 = 90 - TRUNK - 2, ELEV1 = 78, CURL = +(process.env.CURL || 110);
// same bottom solve and fly sweep as author-dumbbell-rear-delt-fly.js (channel sweep about the trunk's long axis)
const bottom = F.armKeys(base.pose, [{ name: 'bottom', plane: PLANE0, elev: ELEV0, axial: -PLANE0, flex: 16, pron: 0, palm: [0, 0, -1], sc: { protract: 6, elevate: 0 } }], base.contacts);
const Bp = bottom.poses.bottom, AX = Bp.ch.shoulder_r.axial, PRON = Bp.ch.wrist_r.pron, P0 = Bp.ch.shoulder_r.plane, E0 = Bp.ch.shoulder_r.elev;
const poses = { k0: Bp };
const NF = 4;
for (let i = 1; i <= NF; i++) {
  const f = i / NF, k = f * f * (3 - 2 * f) * 0.3 + f * 0.7, p = clone(Bp);
  p.ch.shoulder_r = { plane: r1(P0 + (PLANE1 - P0) * f), elev: r1(E0 + (ELEV1 - E0) * k), axial: AX };
  p.ch.elbow_r = { flex: r1(16 + 4 * f) }; p.ch.wrist_r = { pron: PRON, flex: 0, dev: 0 };
  p.ch.sc_r = { protract: r1(6 - 20 * f), elevate: 0 };
  poses[`f${i}`] = F.mirrorArm(p);
}
// hammer curl: only the elbow bends (the upper arm hangs still); the shoulder blade sets a little
const NC = 4;
for (let i = 1; i <= NC; i++) {
  const f = i / NC, p = clone(Bp);
  p.ch.elbow_r = { flex: r1(16 + (CURL - 16) * f) }; p.ch.shoulder_r = { plane: P0, elev: r1(E0 - 3 * f), axial: AX };
  p.ch.sc_r = { protract: r1(6 - 6 * f), elevate: 0 };
  poses[`c${i}`] = F.mirrorArm(p);
}
const kf = B.seqFrames(meta, [['setup', []], ['fly', ['f1', 'f2', 'f3', 'f4']], ['flyLower', ['f3', 'f2', 'f1', 'k0']], ['curl', ['c1', 'c2', 'c3', 'c4']], ['curlLower', ['c3', 'c2', 'c1', 'k0']]], 'k0');
const ex = H.module_(meta, base.contacts, poses, kf);
ex.props = [B.dbProp('r'), B.dbProp('l')];
const Wb = L.fk(poses.k0, base.contacts), Wf = L.fk(poses.f4, base.contacts), Wc = L.fk(poses.c4, base.contacts);
const trunkUp = (W) => Math.atan2(W.neck_c7.p[1] - W.pelvis.p[1], W.neck_c7.p[0] - W.pelvis.p[0]) / B.D2R;
const armFromDown = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]);
B.kin(ex, {
  'Trunk inclination': [`${B.deg(trunkUp(Wb))} above horizontal`, 'Unchanged through both parts'],
  'Horizontal abduction': [`Arms hanging (upper arm ${B.deg(armFromDown(Wb))} from vertical)`, `Upper arm ${B.deg(armFromDown(Wf))} from vertical, about level with the back`],
  'Elbow flexion (curl)': [B.deg(B.elbowAng(Wb)), `${B.deg(B.elbowAng(Wc))} at the top of the hammer curl`],
  'Knee flexion': [B.deg(H.kneeOf(Wb, 'r')), 'Unchanged'],
  Tempo: ['Hold the hinge 0.6 s', 'Fly 1.4 s up and 1.6 s down; curl 1.2 s up and 1.6 s down'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], log: { err: bottom.err } });
