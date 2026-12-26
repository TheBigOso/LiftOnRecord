// Kneeling Single Hamstring Curl:
// on hands and knees on a mat (hands under the shoulders, knees under the hips; the bird dog's base). Lift
// the right leg back until the thigh is level with the trunk and the knee nearly straight, then, keeping the thigh level,
// curl the heel toward the buttock (about 120 degrees), squeeze, straighten slowly, and finally lower the knee back to
// the mat. Hands and the left shin stay planted (prone.js allFours); the right leg's contact weight goes to 0 while it is
// up (FK channels fitted at the planted key, so lift-off is seamless). authoredSide 'right'.
const L = require('./lib');
const { R, V, r1, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const K = require('./families/b7-18');
const meta = require('./families/b7-18-meta').write('kneeling-single-hamstring-curl');
const ENV = (k, d) => +(process.env[k] ?? d);
const A = P.allFours(), { fours, contacts, Wf } = A;
// hip flexion that puts the thigh level (knee at hip height)
const THIGH_LEVEL = (() => { const q = clone(fours); q.ik.leg_r.weight = 0; let a = -40, b = 40; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; q.ch.hip_r = { flex: m, abd: 0, rot: 0 }; if (L.fk(q).knee_r.p[1] > L.fk(q).hip_r.p[1]) a = m; else b = m; } return r1((a + b) / 2); })();
const HIP = THIGH_LEVEL + ENV('HIPOFF', 3), KNEE_TOP = ENV('KNEE', 120), K0 = ENV('K0', 12);
const h0 = fours.ch.hip_r, k0 = fours.ch.knee_r.flex, a0 = fours.ch.ankle_r.dorsi;
const leg = (hip, knee, ankle) => { const q = clone(fours); q.ch.hip_r = { flex: r1(hip), abd: 0, rot: 0 }; q.ch.knee_r = { flex: r1(knee) }; q.ch.ankle_r = { dorsi: r1(ankle) }; q.ik.leg_r.weight = 0; return q; };
const poses = {
  fours, peel: leg(h0.flex - 6, k0 + 8, a0), lift1: leg(h0.flex + (HIP - h0.flex) * 0.45, k0 + 4, -10), lift2: leg(h0.flex + (HIP - h0.flex) * 0.8, 50, -5),
  ext: leg(HIP, K0, 0), c1: leg(HIP, K0 + (KNEE_TOP - K0) * 0.25, 0), c2: leg(HIP, K0 + (KNEE_TOP - K0) * 0.5, 0), c3: leg(HIP, K0 + (KNEE_TOP - K0) * 0.75, 0), top: leg(HIP, KNEE_TOP, 2), squeeze: leg(HIP, KNEE_TOP + 3, 2),
};
const keyframes = K.kfAt(meta, [['setup', 0, 'fours'], ['setup', 0.15, 'peel'], ['setup', 0.4, 'lift1'], ['setup', 0.7, 'lift2'], ['setup', 1, 'ext'], ['curl', 0.3, 'c1'], ['curl', 0.55, 'c2'], ['curl', 0.8, 'c3'], ['curl', 1, 'top'], ['squeeze', 0.5, 'squeeze'], ['squeeze', 1, 'top'],
  ['extend', 0.3, 'c3'], ['extend', 0.55, 'c2'], ['extend', 0.8, 'c1'], ['extend', 1, 'ext'], ['reset', 0.35, 'lift2'], ['reset', 0.65, 'lift1'], ['reset', 0.85, 'peel'], ['reset', 1, 'fours']]);
K.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const sw = P.sweep(ex, [{ joint: 'knee_l', p: Wf.knee_l.p }]);
let footMin = 1e9; const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_l'], probe: (W, pz, t) => { if (t > 0.4 && t < 4.2 + 0.6) footMin = Math.min(footMin, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'shank_r'), H.bottomOf(W, 'calf_r')); } });
const We = L.fk(poses.ext, contacts), Wt = L.fk(poses.top, contacts);
const thighAng = (W) => r1(Math.atan2(W.knee_r.p[1] - W.hip_r.p[1], W.hip_r.p[0] - W.knee_r.p[0]) / R.DEG);
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(P.kneeAngle(We, 'r'))}° with the leg extended back`); set('Knee flexion', 'peak', `≈${Math.round(P.kneeAngle(Wt, 'r'))}° (heel toward the buttock)`);
set('Hip (thigh)', 'setup', `Hip ${HIP}° (thigh ${thighAng(We)}° from level)`); set('Hip (thigh)', 'peak', `Unchanged: thigh ${thighAng(Wt)}° from level`);
set('Hands and knees', 'setup', `Hands under the shoulders, left knee under the hip (hip ${Math.round(fours.ch.hip_l.flex)}°)`); set('Hands and knees', 'peak', 'Hands and the left shin stay planted');
set('Tempo', 'setup', '1 s to lift the leg back'); set('Tempo', 'peak', '1.2 s curl, 0.4 s squeeze, 1.6 s extend, 1 s down');
K.measureFit(ex, 'kneeFlexion', 6);
const fails = [];
if (sw.slide > 0.05 || sw.drift > 0.05) fails.push(`planted hand or knee slides ${JSON.stringify(sw)}`);
if (footMin < 0.5) fails.push(`lifted leg touches the floor ${r1(footMin)}`);
if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
console.log(`Kneeling Single Hamstring Curl: wrote ${L.write(ex)}  thighLevel=${THIGH_LEVEL}\n  ${JSON.stringify({ sw, footMin: r1(footMin), rep: { floor: rep.floor, at: rep.floorAt }, knee: [P.kneeAngle(We, 'r'), P.kneeAngle(Wt, 'r')].map(Math.round), thigh: [thighAng(We), thighAng(Wt)], measure: ex.checks.measure })}`);
K.report('kneeling-single-hamstring-curl', fails);
