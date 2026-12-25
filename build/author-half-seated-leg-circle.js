// Half Seated Leg Circle: seated on
// a mat leaning back about 45 degrees on the hands (planted behind the hips; the leaned-back seat of
// author-weighted-leg-extension-crunch.js), left knee bent with the foot flat (planted), right leg straight. The right leg
// lifts straight to about 25 degrees off the mat and draws one slow circle with the foot (across the midline, up, out,
// down), then lowers. Seat, trunk and hands stay still. authoredSide 'right'.
const L = require('./lib');
const { R, V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b7-28');
const meta = require('./families/b7-28-meta').write('half-seated-leg-circle');
const ENV = (k, d) => +(process.env[k] ?? d);
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const LEAN = ENV('LEAN', 45);
const seatPt = (W) => H.lowPoint(W, 'buttock_r');
const p0 = { root: { pos: [0, 15, 0], rot: { pitch: LEAN } }, ch: { spine_l5: { ...z0(), flex: 4 }, spine_t12: { ...z0(), flex: 3 }, spine_t6: { ...z0(), flex: 2 }, neck_c7: { rot: 0, flex: 10 }, head_c1: { rot: 0, flex: 8 },
  sc_r: { protract: -6, elevate: 4 }, sc_l: { protract: -6, elevate: 4 }, hip_r: { flex: LEAN, abd: 3, rot: 0 }, knee_r: { flex: 3 }, ankle_r: { dorsi: -25 }, hip_l: { flex: 90, abd: 3, rot: 0 }, knee_l: { flex: 90 }, ankle_l: { dorsi: 0 } } };
const seat = L.solvePose(p0, ['root.pos.0', 'root.pos.1'], [(W) => { const s = seatPt(W); return [s[0] * 3, s[1] * 3]; }]).pose;
const Ws = L.fk(seat);
const HAND = { r: [r1(Ws.shoulder_r.p[0] + 5), 2.7, r1(Ws.shoulder_r.p[2] + 6)], l: [r1(Ws.shoulder_l.p[0] + 5), 2.7, r1(Ws.shoulder_l.p[2] - 6)] };
const FOOT_L = [r1(Ws.hip_l.p[0] + ENV('FX', 42)), L.ANKLE_H, -12];
const cFoot = H.legC('l', { pole: [0.3, 1, -0.1] });
const contacts = [H.handC('r', [-0.2, 0.3, 1]), H.handC('l', [-0.2, 0.3, -1]), cFoot];
const GUESS = (s) => [{ [`shoulder_${s}`]: { plane: -40, elev: 40, axial: 0 }, [`elbow_${s}`]: { flex: 20 }, [`wrist_${s}`]: { pron: 0, flex: -70, dev: 0 } }, { [`shoulder_${s}`]: { plane: -60, elev: 50, axial: 40 }, [`elbow_${s}`]: { flex: 30 }, [`wrist_${s}`]: { pron: 80, flex: -70, dev: 0 } }];
let base = clone(seat);
for (const s of ['r', 'l']) { base = H.fitArm(base, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], GUESS(s)); delete base.__cost; }
base = H.fitLeg(base, 'l', cFoot, FOOT_L);
base.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 }, leg_l: { target: FOOT_L.slice(), weight: 1 } };
// right leg resting: hip flexion that lays the heel on the mat
const legLow = (W) => Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'calf_r'), H.bottomOf(W, 'shank_r'));
const restFlex = (() => { let a = 0, b = 90; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, q = clone(base); q.ch.hip_r.flex = m; if (legLow(L.fk(q)) > 0.3) b = m; else a = m; } return r1((a + b) / 2); })();
const rest = clone(base); rest.ch.hip_r = { flex: restFlex, abd: 3, rot: 0 };
const C0 = restFlex + ENV('DEG', 25), AF = ENV('AF', 12), AA = ENV('AA', 10), ABD0 = 4;
const circ = (th) => { const q = clone(base), t = th * R.DEG; q.ch.hip_r = { flex: r1(C0 + AF * Math.cos(t)), abd: r1(ABD0 - AA * Math.sin(t)), rot: 0 }; q.ch.knee_r = { flex: 3 }; q.ch.ankle_r = { dorsi: -28 }; return q; };
const poses = { rest, mid: (() => { const q = clone(rest); q.ch.hip_r.flex = r1((restFlex + C0 + AF) / 2); return q; })(), up: circ(0) };
const kf = [['setup', 0, 'rest'], ['setup', 1, 'rest'], ['raise', 0.5, 'mid'], ['raise', 1, 'up']];
for (let k = 1; k < 8; k++) { poses[`c${k * 45}`] = circ(k * 45); kf.push(['circle', k / 8, `c${k * 45}`]); }
kf.push(['circle', 1, 'up'], ['lower', 0.5, 'mid'], ['lower', 1, 'rest']);
K.wrapAll(poses);
const keyframes = K.kfAt(meta, kf);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [10, 0, 0], size: [180, 0.6, 70] }];
let legGap = 1e9, workMin = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_l'], probe: (W, pz, t) => { if (t > 0.9 && t < 3.9) workMin = Math.min(workMin, legLow(W)); for (const a of ['knee_r', 'ankle_r']) for (const b of ['knee_l', 'ankle_l']) legGap = Math.min(legGap, V.len(V.sub(W[a].p, W[b].p))); } });
const legDeg = (W) => r1(Math.atan2(W.ankle_r.p[1] - W.hip_r.p[1], W.ankle_r.p[0] - W.hip_r.p[0]) / R.DEG);
const Wu = L.fk(poses.up, contacts), Wd = L.fk(poses.c180, contacts), Wr = L.fk(rest, contacts);
K.kinFill(ex, {
  'Hip flexion': [`≈${Math.round(restFlex)}° (leg on the mat)`, `Circle ${Math.round(C0 - AF)}°-${Math.round(C0 + AF)}°: leg ${legDeg(Wd)}° to ${legDeg(Wu)}° from the hip line`],
  'Hip abduction': [`≈${rest.ch.hip_r.abd}°`, `${ABD0 - AA}° (across) to ${ABD0 + AA}° (out)`], Trunk: [`Leaned back ${LEAN}° on the hands`, 'Still'], Tempo: ['0.6 s set, 0.6 s raise', '2.4 s circle, 0.6 s lower'],
});
K.measureFit(ex, 'hipFlexion', 5);
const fails = []; if (rep.slide > 0.05) fails.push(`planted contact slides ${rep.slide}`); if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`); if (workMin < 2) fails.push(`circling leg touches the mat ${r1(workMin)}`); if (legGap < 11) fails.push(`legs collide ${r1(legGap)}`);
console.log(`Half Seated Leg Circle: wrote ${L.write(ex)}\n  ${JSON.stringify({ floor: rep.floor, at: rep.floorAt, slide: rep.slide, restFlex, workMin: r1(workMin), legGap: r1(legGap), leftLeg: [base.ch.hip_l, base.ch.knee_l, base.ch.ankle_l], measure: ex.checks.measure })}`);
K.report(meta.exercise.id, fails);
