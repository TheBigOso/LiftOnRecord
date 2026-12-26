// Bear Plank Kickback: bear plank
// on a mat: hands under the shoulders, knees under the hips hovering about 4 cm off the mat, balls of the feet down with
// the toes tucked, back flat (solved like prone.js allFours, with the knees lifted and the feet on their toes). The right
// leg extends back and up until it is in line with the trunk (knee nearly straight), short squeeze, then returns to the
// hover. Hands and the left foot stay planted; the right leg's contact weight is 0 while it moves. authoredSide 'right'.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const K = require('./families/b7-28');
const meta = require('./families/b7-28-meta').write('bear-plank-kickback');
const ENV = (k, d) => +(process.env[k] ?? d);
const HOVER = ENV('HOVER', 4), r3 = (v) => Math.round(v * 1000) / 1000, z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const ARM = L.reach(8), SH_Y = P.PALM + ARM;
const base = { root: { pos: [0, 50, 0], rot: { pitch: -84 } }, ch: {
  spine_l5: { ...z0(), flex: 2 }, spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: 0 }, head_c1: { rot: 0, flex: 0 },
  sc_r: { protract: 6, elevate: 2 }, sc_l: { protract: 6, elevate: 2 },
  hip_r: { flex: 84, abd: 0, rot: 0 }, hip_l: { flex: 84, abd: 0, rot: 0 }, knee_r: { flex: 100 }, knee_l: { flex: 100 }, ankle_r: { dorsi: 10 }, ankle_l: { dorsi: 10 } } };
P.head(base, -8);
const tie = (W, q) => [(q.ch.hip_r.flex + q.root.rot.pitch - 4) * 0.5, (q.ch.hip_l.flex - q.ch.hip_r.flex), (q.ch.knee_l.flex - q.ch.knee_r.flex), (q.ch.ankle_l.dorsi - q.ch.ankle_r.dorsi)];
const sol = L.solvePose(base, ['root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.hip_l.flex', 'ch.knee_r.flex', 'ch.knee_l.flex', 'ch.ankle_r.dorsi', 'ch.ankle_l.dorsi'], [
  (W, q) => [(P.bottomOf(W, 'shank_r') - HOVER) * 3, P.bottomOf(W, 'foot_r') * 4, (W.shoulder_r.p[1] - SH_Y) * 2, (q.ch.ankle_r.dorsi - ENV('DORSI', 12)) * 0.3, Math.max(0, q.ch.ankle_r.dorsi - 30) * 5,
    Math.min(0, P.bottomOf(W, 'calf_r') - HOVER) * 3], tie], { iters: 500 });
const pf = sol.pose, W0 = L.fk(pf);
const handQ = (s) => P.qArr(s === 'r' ? L.handRotR : L.handRotL);
const contacts = [
  Object.assign(L.handContact('r'), { pole: [-1, 0.1, 0.25], handRot: handQ('r') }), Object.assign(L.handContact('l'), { pole: [-1, 0.1, -0.25], handRot: handQ('l') }),
  Object.assign(L.legContact('r'), { label: 'Right foot (toes tucked)', pole: [0.4, -1, 0.05], handRot: P.qArr(W0.ankle_r.q) }),
  Object.assign(L.legContact('l'), { label: 'Left foot (toes tucked)', pole: [0.4, -1, -0.05], handRot: P.qArr(W0.ankle_l.q) }),
];
const HT = {}, AT = {};
for (const s of ['r', 'l']) { const S = W0[`shoulder_${s}`].p; HT[s] = [r3(S[0]), r3(P.PALM), r3(S[2])]; AT[s] = W0[`ankle_${s}`].p.map(r3); }
pf.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 }, leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };
const bear = P.fitAll(pf, contacts), Wb = L.fk(bear, contacts);
// kick: hip extends until the thigh is in line with the trunk, knee straightens
const trunkDir = V.norm(V.sub(Wb.neck_c7.p, Wb.pelvis.p));
const lineHip = (() => { const q = clone(bear); q.ik.leg_r.weight = 0; q.ch.knee_r = { flex: 5 }; let a = -20, b = 60; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; q.ch.hip_r = { flex: m, abd: 0, rot: 0 }; const W = L.fk(q); const d = V.norm(V.sub(W.knee_r.p, W.hip_r.p)); if (V.dot(d, [0, 1, 0]) < -V.dot(trunkDir, [0, 1, 0])) b = m; else a = m; } return r1((a + b) / 2); })();
const HIP_TOP = Math.max(-19, lineHip), h0 = bear.ch.hip_r, k0 = bear.ch.knee_r.flex, a0 = bear.ch.ankle_r.dorsi;
const kick = (f) => { const q = clone(bear); q.ch.hip_r = { flex: r1(h0.flex + (HIP_TOP - h0.flex) * f), abd: r1(h0.abd * (1 - f)), rot: r1(h0.rot * (1 - f)) }; q.ch.knee_r = { flex: r1(k0 + 10 * Math.sin(Math.PI * Math.min(1, f * 1.6)) * (1 - f) + (6 - k0) * Math.pow(f, 1.2)) }; q.ch.ankle_r = { dorsi: r1(a0 + (-25 - a0) * f) }; q.ik.leg_r.weight = f > 0 ? 0 : 1; return q; };
const poses = { bear, peel: kick(0.06), k1: kick(0.3), k2: kick(0.6), k3: kick(0.85), top: kick(1), squeeze: kick(1.03) };
poses.squeeze.ch.hip_r.flex = Math.max(-20, poses.squeeze.ch.hip_r.flex);
K.wrapAll(poses);
const keyframes = K.kfAt(meta, [['setup', 0, 'bear'], ['setup', 1, 'bear'], ['kick', 0.1, 'peel'], ['kick', 0.4, 'k1'], ['kick', 0.65, 'k2'], ['kick', 0.85, 'k3'], ['kick', 1, 'top'], ['squeeze', 0.5, 'squeeze'], ['squeeze', 1, 'top'],
  ['return', 0.3, 'k3'], ['return', 0.55, 'k2'], ['return', 0.8, 'k1'], ['return', 0.95, 'peel'], ['return', 1, 'bear']]);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [-5, 0, 0], size: [180, 0.6, 62] }];
const sw = P.sweep(ex, []);
let kneeMin = 1e9, footMin = 1e9;
const rep = H.loopReport(ex, { probe: (W, pz) => { kneeMin = Math.min(kneeMin, P.bottomOf(W, 'shank_l'), P.bottomOf(W, 'calf_l')); if (pz.ik.leg_r.weight < 0.999) footMin = Math.min(footMin, P.bottomOf(W, 'foot_r'), P.bottomOf(W, 'shank_r')); } });
const Wt = L.fk(poses.top, contacts);
K.kinFill(ex, {
  'Hands and feet': [`Hands under the shoulders, knees ${r1(P.bottomOf(Wb, 'shank_r'))} cm off the mat, toes tucked (ankle ${Math.round(a0)}°)`, 'Hands and the left foot stay planted; the left knee keeps hovering'],
  'Hip extension': [`Hip ${Math.round(h0.flex)}°`, `Hip ${Math.round(poses.top.ch.hip_r.flex)}° (thigh in line with the trunk at ${lineHip}°)`],
  Knee: [`≈${Math.round(P.kneeAngle(Wb, 'r'))}°`, `≈${Math.round(P.kneeAngle(Wt, 'r'))}°`], 'Pelvis and trunk': [`Trunk ${Math.round(-bear.root.rot.pitch)}° from vertical`, 'Unchanged'], Tempo: ['0.8 s bear hold', '1.2 s back, 0.5 s squeeze, 1.4 s in'],
});
K.measureFit(ex, 'hipFlexion', 6);
const fails = []; if (sw.slide > 0.05) fails.push(`planted contacts slide ${JSON.stringify(sw)}`); if (kneeMin < 1) fails.push(`left knee touches down ${r1(kneeMin)}`); if (footMin < -0.3) fails.push(`moving foot through the mat ${r1(footMin)}`); if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`); if (sol.cost > 1) fails.push(`bear solve cost ${sol.cost}`);
console.log(`Bear Plank Kickback: wrote ${L.write(ex)}\n  ${JSON.stringify({ cost: r1(sol.cost), root: bear.root, hipKneeAnkle: [h0, k0, a0], kneeMin: r1(kneeMin), footMin: r1(footMin), slide: sw.slide, floor: rep.floor, lineHip, measure: ex.checks.measure })}`);
K.report(meta.exercise.id, fails);
