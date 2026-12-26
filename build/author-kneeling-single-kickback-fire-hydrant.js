// Kneeling Single Kickback Fire Hydrant:
// on all fours on a mat (prone.js allFours: hands under the shoulders, knees under the hips). The right leg kicks
// straight back until it is level with the trunk (hip extension, knee nearly straight), bends back in until the knee hovers
// under the hip, then lifts out to the side with the knee bent (fire hydrant: hip abduction to the rig's 45-degree limit
// with the shin level), and lowers to the mat. Kick keys as the kneeling hamstring curl's leg lift, hydrant keys as
// author-fire-hydrant.js. Hands and the left shin stay planted; the right leg's contact weight is 0 while it moves.
// authoredSide 'right'.
const L = require('./lib');
const { R, r1, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const K = require('./families/b7-28');
const meta = require('./families/b7-28-meta').write('kneeling-single-kickback-fire-hydrant');
const A = P.allFours(), { fours, contacts, Wf } = A;
const THIGH_LEVEL = (() => { const q = clone(fours); q.ik.leg_r.weight = 0; let a = -40, b = 40; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; q.ch.hip_r = { flex: m, abd: 0, rot: 0 }; if (L.fk(q).knee_r.p[1] > L.fk(q).hip_r.p[1]) a = m; else b = m; } return r1((a + b) / 2); })();
const HIP_TOP = Math.max(-19, THIGH_LEVEL - 2), h0 = fours.ch.hip_r, k0 = fours.ch.knee_r.flex, a0 = fours.ch.ankle_r.dorsi;
const leg = (hip, knee, ankle, abd = 0, rot = h0.rot) => { const q = clone(fours); q.ch.hip_r = { flex: r1(hip), abd: r1(abd), rot: r1(rot) }; q.ch.knee_r = { flex: r1(knee) }; q.ch.ankle_r = { dorsi: r1(ankle) }; q.ik.leg_r.weight = 0; return q; };
// kick: thigh from vertical to level while the knee straightens
const kick = (f) => leg(h0.flex + (HIP_TOP - h0.flex) * f, k0 + 8 * Math.sin(Math.PI * Math.min(1, f * 1.4)) * (1 - f) + (8 - k0) * Math.pow(f, 1.3), a0 + (-20 - a0) * f, h0.abd * (1 - f), h0.rot * (1 - f));
// hydrant: as author-fire-hydrant.js (hip rotation solved per key so the shin stays level once the knee is up)
const ABD_TOP = 44;
function lift(f) {
  const q = clone(fours);
  q.ch.hip_r = { flex: r1(h0.flex - 2 * f), abd: r1(h0.abd + (ABD_TOP - h0.abd) * f), rot: h0.rot };
  q.ch.knee_r = { flex: r1(k0 + 4 * Math.sin(Math.PI * Math.min(1, f))) };
  q.ch.ankle_r = { dorsi: r1(a0 + (-50 - a0) * f) };
  q.ik.leg_r.weight = 0;
  const g = Math.min(1, f / 0.3);
  const tgt = (W) => [(W.ankle_r.p[1] - (W.knee_r.p[1] * g + Wf.ankle_r.p[1] * (1 - g) + 0.6 + 0.6 * Math.sin(Math.PI * Math.min(1, f / 0.3)))) * 2];
  q.ch.hip_r.rot = r1(L.solvePose(q, ['ch.hip_r.rot'], [tgt, L.obj.reg('ch.hip_r.rot', h0.rot, 0.01)]).pose.ch.hip_r.rot);
  return q;
}
const poses = { fours, peel: leg(h0.flex - 4, k0 + 6, a0), k1: kick(0.3), k2: kick(0.6), k3: kick(0.85), kTop: kick(1), hover: leg(h0.flex - 6, k0 + 12, a0 + 10), back: leg(h0.flex - 14, k0 + 25, a0 + 10), h1: lift(0.25), h2: lift(0.5), h3: lift(0.75), hTop: lift(1), near: leg(h0.flex - 1, k0 + 2, a0) };
K.wrapAll(poses);
const keyframes = K.kfAt(meta, [['setup', 0, 'fours'], ['setup', 1, 'fours'], ['kick', 0.12, 'peel'], ['kick', 0.4, 'k1'], ['kick', 0.65, 'k2'], ['kick', 0.85, 'k3'], ['kick', 1, 'kTop'], ['in', 0.3, 'k2'], ['in', 0.7, 'back'], ['in', 1, 'hover'],
  ['hydrant', 0.25, 'h1'], ['hydrant', 0.5, 'h2'], ['hydrant', 0.75, 'h3'], ['hydrant', 1, 'hTop'], ['lower', 0.3, 'h2'], ['lower', 0.65, 'h1'], ['lower', 0.88, 'near'], ['lower', 1, 'fours']]);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [-5, 0, 0], size: [180, 0.6, 62] }];
const sw = P.sweep(ex, [{ joint: 'knee_l', p: Wf.knee_l.p }]);
let footMin = 1e9, footAt = 0; const rep = H.loopReport(ex, { probe: (W, pz, t) => { if (t > 1.0 && t < 4.8) { const v = Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'shank_r')); if (v < footMin) { footMin = v; footAt = +t.toFixed(2); } } } });
const Wk = L.fk(poses.kTop, contacts), Wh = L.fk(poses.hTop, contacts);
const thighAng = (W) => r1(Math.atan2(W.knee_r.p[1] - W.hip_r.p[1], W.hip_r.p[0] - W.knee_r.p[0]) / R.DEG);
K.kinFill(ex, {
  'Hands and knees': [`Hands under the shoulders, knees under the hips (hip ${Math.round(h0.flex)}°)`, 'Hands and the left shin stay planted'],
  'Hip extension': [`Hip ${Math.round(h0.flex)}°`, `Hip ${Math.round(poses.kTop.ch.hip_r.flex)}°, thigh ${thighAng(Wk)}° from level, knee ≈${Math.round(P.kneeAngle(Wk, 'r'))}°`],
  'Hip abduction': [`≈${Math.round(h0.abd)}°`, `${ABD_TOP}° channel, knee ${r1(Wh.knee_r.p[1] - Wf.knee_r.p[1])} cm up`],
  'Pelvis and trunk': [`Trunk ${Math.round(-fours.root.rot.pitch)}° from vertical`, 'Unchanged (pelvis fixed)'], Tempo: ['0.8 s on all fours', '1.2 s kick, 1 s in, 1.1 s hydrant, 1.1 s down'],
});
K.measureFit(ex, 'hipFlexion', 6);
const fails = []; if (sw.slide > 0.05 || sw.drift > 0.05) fails.push(`planted hand or knee slides ${JSON.stringify(sw)}`); if (footMin < -0.3) fails.push(`moving leg touches the mat ${r1(footMin)}`); if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
console.log(`Kickback Fire Hydrant: wrote ${L.write(ex)}\n  ${JSON.stringify({ sw, footMin: r1(footMin), footAt, floor: rep.floor, thighLevel: THIGH_LEVEL, kTop: poses.kTop.ch.hip_r, kneeTop: P.kneeAngle(Wk, 'r'), measure: ex.checks.measure })}`);
K.report(meta.exercise.id, fails);
