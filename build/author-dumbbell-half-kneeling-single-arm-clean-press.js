// Dumbbell Half Kneeling Single Arm Clean Press: half kneeling
// as author-kneeling-single-arm-dumbbell-shoulder-press.js (b4-shoulders3 halfKneel: right knee down on a pad under the hip,
// toes tucked, left foot flat in front, both knees about 90 degrees, trunk tall, left hand on the hip). The dumbbell hangs
// in the right hand beside the hip, palm in. Strict clean: the elbow bends and lifts the dumbbell close to the body, then
// turns under so the dumbbell lands at the front of the right shoulder (palm in, elbow forward and down). Press: straight
// up over the shoulder to a nearly straight arm, the palm turning forward and the elbow travelling out to the side; pause;
// lower to the shoulder, then uncurl back to the hang. The legs and pelvis stay still. Authored right (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-half-kneeling-single-arm-clean-press.json');
const ID = meta.exercise.id;

const PAD = 3.5;
const base = K.halfKneel({ down: 'r', kneeY: 5.0, toePitch: 88, frontKnee: 90, width: 10, thigh: 4 });
const P0 = base.pose, ctc = base.contacts;
{ const hh = H.handsOnHips(P0); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) P0.ch[`${j}_l`] = clone(hh.ch[`${j}_l`]); }
P0.ch.sc_r = { protract: 4, elevate: 0 };
const lerp = (a, b, f) => a + (b - a) * f;
const IN = [0, 0, -1], PALM_F = V.norm([1, 0, -0.2]);
const RACK_UA = B.dirOf(40, 40), RACK_FA = V.norm([0.5, 1, 0]);
const keys = [
  { name: 'h0', dir: B.dirOf(0, 13), flex: 8, palm: IN, hint: [-1, 0, 0], sc: { protract: 4, elevate: 0 } },
  { name: 'c1', ua: B.dirOf(10, 16), fa: B.dirOf(80, 55), palm: IN, sc: { protract: 4, elevate: 4 } },
  { name: 'c2', ua: B.dirOf(35, 30), fa: V.norm([0.45, 0.85, -0.05]), palm: IN, sc: { protract: 4, elevate: 8 }, guess: { plane: 35, elev: 30, axial: -20, flex: 125, pron: 90 } },
  { name: 'rk', ua: RACK_UA, fa: RACK_FA, palm: IN, sc: { protract: 6, elevate: 2 }, guess: { plane: 40, elev: 40, axial: -20, flex: 125, pron: 90 } },
];
for (let i = 1; i <= 4; i++) {
  const f = i / 4;
  keys.push({ name: `p${i}`, palm: B.slerp(IN, PALM_F, Math.min(1, f * 1.3)), hint: B.slerp([1, -0.5, 0.3], [0.35, -0.5, 1], f),
    wrist: (S) => { const w0 = V.add(V.add(S, V.scale(RACK_UA, L.UA)), V.scale(RACK_FA, L.FA)), top = V.add(S, [2, L.reach(8) * 0.999, 2]); const u = f * f * (3 - 2 * f) * 0.5 + f * 0.5; return [lerp(w0[0], top[0], u), lerp(w0[1], top[1], f), lerp(w0[2], top[2], u)]; },
    sc: { protract: r1(lerp(6, 8, f)), elevate: r1(lerp(2, 12, f * f)) } });
}
const { poses, err } = B.chain(P0, ctc, keys, { mirror: false, guess: { plane: 0, elev: 13, axial: 0, flex: 8, pron: 90 } });
const kf = B.seqFrames(meta, [['setup', []], ['clean', ['c1', 'c2', 'rk']], ['press', ['p1', 'p2', 'p3', 'p4']], ['top', []], ['lower', ['p3', 'p2', 'p1', 'rk']], ['return', ['c2', 'c1', 'h0']]], 'h0');
const ex = H.module_(meta, ctc, poses, kf);
ex.props = [B.dbProp('r')];
{ const Wk = L.fk(P0, ctc); ex.props.push({ id: 'mat', kind: 'mat', center: [r1(Wk.knee_r.p[0] - 4), 0, r1(Wk.knee_r.p[2])], size: [34, PAD, 26] }); }
const Wh = L.fk(poses.h0, ctc), Wr = L.fk(poses.rk, ctc), Wt = L.fk(poses.p4, ctc);
B.kin(ex, {
  Stance: [`Down knee ${Math.round(H.kneeOf(Wh, 'r'))}°, front knee ${Math.round(H.kneeOf(Wh, 'l'))}°, down thigh about vertical (hip ${Math.round(poses.h0.ch.hip_r.flex)}°)`, 'Unchanged'],
  'Elbow flexion': [`${B.deg(B.elbowAng(Wh))} at the hang, ${B.deg(B.elbowAng(Wr))} in the rack`, `${B.deg(B.elbowAng(Wt))} overhead`],
  'Shoulder elevation': [`${B.deg(B.humElev(Wh))} at the hang, ${B.deg(B.humElev(Wr))} in the rack`, `${B.deg(B.humElev(Wt))} overhead`],
  'Trunk lean': ['Vertical', 'Vertical (held)'],
  Tempo: ['Hang 0.6 s', 'Clean 1.0 s, press 1.4 s, 0.4 s at the top, 1.8 s down to the shoulder, 1.2 s to the hang'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }], log: { err } });
