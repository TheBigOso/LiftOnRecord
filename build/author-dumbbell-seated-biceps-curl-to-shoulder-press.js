// Dumbbell Seated Biceps Curl to Shoulder Press:
// sitting tall on the end of a flat bench, feet flat, a dumbbell in each hand hanging beside
// the bench end, palms forward. Curl both dumbbells to the shoulders, lift the elbows out and turn the palms forward, press
// overhead, lower to the shoulders, turn back and lower the curl. Bilateral. Seat and curl arc exactly as
// author-seated-dumbbell-curl.js (b4-curls2 arcCurl, dumbbells clear of the bench end); press path from b4-shoulders2
// pressKeys; sequence from b8-19 curlPressSeq.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/b3-curls');
const KC = require('./families/b4-curls2');
const K = require('./families/b4-squats2');
const D = require('./families/dumbbell');
const S2 = require('./families/b4-shoulders2');
const X = require('./families/b8-19');
const m = X.meta(Object.assign(X.CURL_PRESS_SPEC({ seated: true }), {
  id: 'dumbbell-seated-biceps-curl-to-shoulder-press', name: 'Dumbbell Seated Biceps Curl to Shoulder Press', url: '',
  aliases: ['Seated dumbbell curl and press', 'Seated curl to overhead press', 'Bench curl press combo'],
}));
const ENV = (k, d) => +(process.env[k] ?? d);
const SEAT_H = 45, BENCH = { id: 'bench', kind: 'bench', center: [-40, 0, 0], size: [110, SEAT_H, 30] };
const SEAT_END = BENCH.center[0] + BENCH.size[0] / 2, SEAT_OFF = -4.2, STANCE = 13, FOOT_DX = 42, BACK = 9;
const st = L.POSES.standing({ stance: STANCE, toeOut: 10 });
const contacts = st.contacts;
let p = clone(st.pose); delete p.ik;
Object.assign(p.ch, { spine_l5: { rot: 0, flex: -4, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: 2, latFlex: 0 },
  hip_r: { flex: 88, abd: 4, rot: -4 }, hip_l: { flex: 88, abd: 4, rot: -4 }, knee_r: { flex: 90 }, knee_l: { flex: 90 }, sc_r: { protract: -4, elevate: 0 }, sc_l: { protract: -4, elevate: 0 },
  neck_c7: { rot: 0, flex: 2 }, head_c1: { rot: 0, flex: 2 } });
p.root.pos = [SEAT_END - BACK, 55, 0]; p.root.rot = { pitch: -4 };
const seatY = (W) => Math.min(...['buttock_r', 'buttock_l', 'pelvis'].map((id) => C.shapePlaneDist(W, id, [0, SEAT_H, 0], [0, 1, 0])));
p = L.solvePose(p, ['root.pos.1'], [(W) => [(seatY(W) - SEAT_OFF) * 4]]).pose;
const W0 = L.fk(p);
p.ik = { leg_r: { target: [r1(W0.hip_r.p[0] + FOOT_DX), L.ANKLE_H, STANCE], weight: 1 }, leg_l: { target: [r1(W0.hip_r.p[0] + FOOT_DX), L.ANKLE_H, -STANCE], weight: 1 } };
const base = p;
const FS = [0, 0.25, 0.5, 0.75, 1];
const boxB = { center: BENCH.center, size: BENCH.size };
const CLR = 1.0, HZ = 30, S = L.fk(base, contacts).shoulder_r.p;
const arc = (dx) => { const dz = HZ - S[2], y = S[1] - Math.sqrt(Math.max(0, 61.8 ** 2 - dx * dx - dz * dz)); return KC.arcCurl(base, { handle0: [S[0] + dx, y, HZ], axis: [0, 0, 1], flex1: 128, drift: [4, 2, 0], FS, contacts, guess: [40, 12, -40, 8, 0], armOpt: { minElev: 6 } }); };
let lo = 0, hi = 30, A = null;
for (let i = 0; i < 12; i++) { const mm = (lo + hi) / 2, r = arc(mm); if (D.dumbbellBoxClearance(L.fk(r.poses[0], contacts), 'r', boxB, 'handle') > CLR) { hi = mm; A = r; } else lo = mm; }
if (!A) A = arc(hi);
const cp = {}, names = [];
A.poses.forEach((q, i) => { delete q.__cost; delete q.__H; KC.mirrorArmTo(q); if (i) KC.unwrapTo(q, cp[names[i - 1]]); cp[`c${i}`] = q; names.push(`c${i}`); });
const seq = X.curlPressSeq(base, { names, poses: cp });
const ex = X.H.assemble(m, { contacts, poses: seq.poses, keyframes: seq.keyframes, props: [BENCH, ...C.dumbbells(['r', 'l'])] });
const legs = ['thigh_r', 'thigh_l', 'quad_r', 'quad_l', 'buttock_r', 'buttock_l', 'shank_r', 'shank_l', 'calf_r', 'calf_l'];
const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_r', 'leg_l'], box: boxB, skip: (s, id) => legs.includes(id) });
const Wb = L.fk(cp.c0, contacts), Wc = L.fk(cp[names[names.length - 1]], contacts), Wp = L.fk(seq.poses.pb, contacts), Wt = L.fk(seq.poses.ptop, contacts);
X.H.kin(ex, { 'Elbow flexion': [`≈${Math.round(C.elbowFlex(Wb, 'r'))}° (arms long, dumbbells just past the bench end)`, `≈${Math.round(C.elbowFlex(Wc, 'r'))}° at the top of the curl, ≈${Math.round(C.elbowFlex(Wt, 'r'))}° at the top of the press`],
  'Shoulder elevation': [`≈${Math.round(S2.humElev(Wp))}° at the start of the press`, `≈${Math.round(S2.humElev(Wt))}° at the top`], Grip: ['Palms forward / up in the curl', 'Palms forward in the press'],
  Tempo: ['Arms long 0.6 s', 'Curl 1.3 s, turn 0.4 s, press 1.2 s, hold 0.3 s, lower 1.2 s, turn 0.5 s, lower curl 2 s'] });
X.H.finish(ex, m, { pad: 4, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, err: seq.err.ptop, seat: +seatY(Wb).toFixed(2) }, fails: rep.clear.d < -0.5 || rep.dbFloor < 0 ? ['dumbbell clearance'] : rep.jump.v > 6 ? [`jump ${JSON.stringify(rep.jump)}`] : [] });
