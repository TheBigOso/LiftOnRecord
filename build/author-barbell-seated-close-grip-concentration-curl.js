// Barbell Seated Close grip Concentration Curl:
// seated on the end of a flat bench (45 cm), feet wide and flat a little in front of the knees, trunk leaning
// forward from the hips with a flat back. Close underhand grip (palms up, 30 cm between the handle points); the backs of
// both upper arms, just above the elbows, rest against the insides of the thighs near the knees, so the upper arms stay
// still and hang nearly vertical. The forearms curl the bar up toward the face, short squeeze, slow lower until the arms
// are nearly straight with the bar in front of the shins. The seat height and trunk lean are solved so the rig buttocks
// rest on the pad and each elbow sits on the inner thigh surface one upper-arm length below the shoulder. Arms: b8-13.js
// buildCurl (b6-02 curlPosesW, 12 keys) with the elbow pinned on the thigh (start angle solved so the bar clears the legs). Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-curls');
const B = require('./families/b3-back');
const W6 = require('./families/b6-02');
const meta = require('./meta/barbell-seated-close-grip-concentration-curl.json');

const ENV = (k, d) => +(process.env[k] ?? d);
const SEAT_H = 45, BENCH = { id: 'bench', kind: 'bench', center: [-40, 0, 0], size: [110, SEAT_H, 30] };
const SEAT_END = BENCH.center[0] + BENCH.size[0] / 2;
const STANCE = ENV('STANCE', 30), FOOT_DX = ENV('FOOTDX', 34), HIP_ABD = ENV('HABD', 16), ELB_T = ENV('ELBT', 0.75), GW = ENV('GW', 30), A1 = ENV('A1', 125);
const st = L.POSES.standing({ stance: STANCE, toeOut: 15 });
const contacts = ['r', 'l'].map((s) => Object.assign(L.legContact(s), { pole: [Math.cos(15 * R.DEG), 0, (s === 'r' ? 1 : -1) * Math.sin(20 * R.DEG)].map((v) => +v.toFixed(4)), handRot: L.footRot(s === 'r' ? -15 : 15).map((v) => +v.toFixed(6)) }));
let p = clone(st.pose); delete p.ik;
Object.assign(p.ch, { spine_l5: { rot: 0, flex: 8, latFlex: 0 }, spine_t12: { rot: 0, flex: 8, latFlex: 0 }, spine_t6: { rot: 0, flex: 6, latFlex: 0 },
  hip_r: { flex: 95, abd: HIP_ABD, rot: -8 }, hip_l: { flex: 95, abd: HIP_ABD, rot: -8 }, knee_r: { flex: 95 }, knee_l: { flex: 95 }, sc_r: { protract: 8, elevate: -2 }, sc_l: { protract: 8, elevate: -2 },
  neck_c7: { rot: 0, flex: -14 }, head_c1: { rot: 0, flex: -10 } });
p.root.pos = [SEAT_END - 12, 52, 0]; p.root.rot = { pitch: -22 };
p.ik = { leg_r: { target: [r1(p.root.pos[0] + FOOT_DX), L.ANKLE_H, STANCE], weight: 1 }, leg_l: { target: [r1(p.root.pos[0] + FOOT_DX), L.ANKLE_H, -STANCE], weight: 1 } };
const seatY = (W) => Math.min(...['buttock_r', 'buttock_l', 'pelvis'].map((id) => C.shapePlaneDist(W, id, [0, SEAT_H, 0], [0, 1, 0])));
const UA = V.len(L.rig.byId.elbow_r.offset);
// elbow target on the inner thigh surface (upper arm capsule radius about 3.6 cm off the thigh surface), fraction ELB_T
function elbowOnThigh(W) {
  const a = W.hip_r.p, b = W.knee_r.p, ax = V.norm(V.sub(b, a)), c = V.add(a, V.scale(V.sub(b, a), ELB_T));
  let m = [0, 0, -1]; m = V.norm(V.sub(m, V.scale(ax, V.dot(m, ax))));
  const r = 8.7 + (5.4 - 8.7) * ELB_T;
  return V.add(V.add(c, V.scale(m, r + 3.4)), [0, 2.5, 0]);
}
const sol = L.solvePose(p, ['root.pos.1', 'root.rot.pitch'], [(W) => [seatY(W) * 4], (W) => [(V.len(V.sub(elbowOnThigh(W), W.shoulder_r.p)) - UA) * 3]], { iters: 400, contacts });
const base = sol.pose; for (const s of ['r', 'l']) { base.ch[`hip_${s}`].flex = r1(base.ch[`hip_${s}`].flex); }
const W0 = L.fk(base, contacts), E = elbowOnThigh(W0);
const res = [seatY(W0), V.len(V.sub(E, W0.shoulder_r.p)) - UA].map((v) => +v.toFixed(2));
let legGap = 1e9;
require('./families/b8-13').buildCurl(meta, {
  base, contacts, E, a1: A1, gw: GW, under: true, name: 'Barbell Seated Close grip Concentration Curl', props: [BENCH], clear: 1.0,
  tempo: ['Arms long 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom'],
  fixed: ['ankle_r', 'ankle_l', 'pelvis'],
  rows: (set, { sw, Wb, poses }) => {
    for (const q of Object.values(poses)) { const W = L.fk(q, contacts); legGap = Math.min(legGap, W6.barClear(W, 32, /^(?!(shank|calf|thigh|quad|foot)_)/).d); }
    set('Bar clearance', 'setup', `Close underhand grip, ${GW} cm between the handle points; bar ${r1(sw.barBody)} cm or more off the body, ${r1(legGap)} cm off the legs`);
    set('Bar clearance', 'peak', `Grip width steady within ${sw.widthRange} cm`);
    set('Trunk angle', 'setup', `≈${Math.round(B.trunkLean(Wb))}° from vertical, seated (seat ${SEAT_H} cm); elbows on the inner thighs at ${Math.round(ELB_T * 100)}% of the thigh`);
    set('Trunk angle', 'peak', 'Unchanged (held); upper arms still against the thighs');
  },
  checks: (sw, { Wb, Wt }) => [[Math.abs(res[0]) < 0.6 && Math.abs(res[1]) < 1.0, `seat / elbow solve residual ${res}`], [legGap > 0.3, `bar into the legs (${r1(legGap)})`], [V.len(V.sub(Wb.elbow_r.p, Wt.elbow_r.p)) < 2.5, 'elbow drifts']],
});
console.log(`  seat/elbow residual ${res} root ${JSON.stringify(base.root)} E ${E.map(r1)}`);
