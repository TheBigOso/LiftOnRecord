// Jack Step.
// Stand tall, feet together, arms by the sides. Step the right foot out wide to the side while
// sweeping both straight arms out and overhead (frontal plane), then step back in and sweep the arms down; then the same
// to the left (mirror). Both feet are leg contacts; the stepping foot hands over to FK (released key with channels fitted
// to the planted IK), lifts a few cm on the way out and in (gear-g3attach standLeg on the left leg), and is planted again
// at its new spot. The pelvis shifts toward the middle of the wide stance.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const K = require('./families/b8-27');
const G = require('./families/gear-g3attach');
const CB = require('./families/core-b');
const ID = 'jack-step';
const meta = require('./families/b8-27-meta').write(ID);

const TOE = 6, HALF = 7, OUT = +(process.env.OUT || 44);
const legR = H.legC('r', { rot: H.footQ(0, -TOE) }), legL = H.legC('l', { rot: H.footQ(0, TOE) });
const contacts = [legR, legL];
const FIN = { r: [0, L.ANKLE_H, HALF], l: [0, L.ANKLE_H, -HALF] }, FOUT = [0, L.ANKLE_H, OUT];
// arms in the frontal plane: u 0 = by the sides, 1 = overhead
function arms(p, u) {
  for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane: r1(4 + 6 * u), elev: r1(8 + 160 * u), axial: 0 }; p.ch[`elbow_${s}`] = { flex: r1(8 - 3 * u) }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; p.ch[`sc_${s}`] = { protract: 0, elevate: r1(24 * u * u) }; }
  return p;
}
// both feet planted at fr / fl, pelvis over their midpoint, knees `knee`
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
function two(fr, fl, u, knee = 6) {
  let p = clone(st); delete p.ik;
  p.root.pos = [0, 90, r1((fr[2] + fl[2]) / 2)]; p.root.rot = { pitch: 0, roll: 0 };
  p.ik = { leg_r: { target: fr.slice(), weight: 1 }, leg_l: { target: fl.slice(), weight: 1 } };
  let a = 70, b = 100; for (let i = 0; i < 50; i++) { const y = (a + b) / 2; p.root.pos[1] = y; const W = L.fk(p, contacts); if (Math.max(H.kneeOf(W, 'l'), H.kneeOf(W, 'r')) > knee) a = y; else b = y; } p.root.pos[1] = r1((a + b) / 2);
  p = H.fitLeg(p, 'r', legR, fr, { rot: TOE }); p = H.fitLeg(p, 'l', legL, fl, { rot: -TOE }); delete p.__cost;
  return arms(p, u);
}
// right foot in the air on the way out: standing on the left leg, pelvis over the left foot, hip abducted
const S = G.standLeg({ leg: (k) => ({ hip: { flex: 6, abd: k }, knee: 18, ankle: -6 }), hinge: 0, lean: 2, lift: +(process.env.LIFT || 5), toe: TOE, half: HALF, shiftZ: -3.5, hands: 'free' });
const air = (abd, u) => { const q = S.poseAt(abd, { arms: false }); delete q.__cost; q.ik = { leg_r: { target: FIN.r.slice(), weight: 0 }, leg_l: { target: FIN.l.slice(), weight: 1 } }; return arms(q, u); };
const P = { in: two(FIN.r, FIN.l, 0), out: two(FOUT, FIN.l, 1), outH: two(FOUT, FIN.l, 1.03, 8) };
P.relIn = clone(P.in); P.relIn.ik.leg_r.weight = 0;
P.relOut = clone(P.out); P.relOut.ik.leg_r = { target: FOUT.slice(), weight: 0 };
P.air1 = air(12, 0.35); P.air2 = air(24, 0.65);
P.air1.ik.leg_r.target = FIN.r.slice(); P.air2.ik.leg_r.target = FIN.r.slice();
// hover keys: the released pose with the knee bent until the foot clears the floor by 1.5 cm (no dip on the way down)
function hover(q) { const h = clone(q); let k0 = h.ch.knee_r.flex, k1 = k0 + 40; for (let i = 0; i < 30; i++) { const m = (k0 + k1) / 2; h.ch.knee_r = { flex: m }; h.ch.hip_r = Object.assign({}, q.ch.hip_r, { flex: q.ch.hip_r.flex + (m - q.ch.knee_r.flex) * 0.5 }); if (H.bottomOf(L.fk(h, contacts), 'foot_r') < 1.5) k0 = m; else k1 = m; } h.ch.knee_r.flex = r1(k1); h.ch.hip_r.flex = r1(h.ch.hip_r.flex); return h; }
P.hovIn = hover(P.relIn); P.hovOut = hover(P.relOut);
// left step = mirror (left foot steps out to -OUT); planted targets restored exactly
const M = (q, wr, wl, tr, tl) => { const m = CB.mirror(q); m.ik = { leg_r: { target: tr.slice(), weight: wr }, leg_l: { target: tl.slice(), weight: wl } }; return m; };
const FOUTL = [0, L.ANKLE_H, -OUT];
Object.assign(P, { hovInL: M(P.hovIn, 1, 0, FIN.r, FIN.l), hovOutL: M(P.hovOut, 1, 0, FIN.r, FOUTL), relInL: M(P.relIn, 1, 0, FIN.r, FIN.l), air1L: M(P.air1, 1, 0, FIN.r, FIN.l), air2L: M(P.air2, 1, 0, FIN.r, FIN.l), relOutL: M(P.relOut, 1, 0, FIN.r, FOUTL), outL: M(P.out, 1, 1, FIN.r, FOUTL), outHL: M(P.outH, 1, 1, FIN.r, FOUTL) });
// the out pose's released copy must target the out spot (weight 0 anyway) and the planted out pose targets FOUT
P.out.ik.leg_r.target = FOUT.slice(); P.outH.ik.leg_r.target = FOUT.slice();
const kl = [['in', 'setup', 0], ['in', 'setup', 1], ['relIn', 'outR', 0.06], ['hovIn', 'outR', 0.16], ['air1', 'outR', 0.32], ['air2', 'outR', 0.48], ['hovOut', 'outR', 0.62], ['relOut', 'outR', 0.72], ['out', 'outR', 0.8], ['outH', 'outR', 1],
  ['out', 'inR', 0.12], ['relOut', 'inR', 0.2], ['hovOut', 'inR', 0.3], ['air2', 'inR', 0.45], ['air1', 'inR', 0.6], ['hovIn', 'inR', 0.76], ['relIn', 'inR', 0.88], ['in', 'inR', 1],
  ['relInL', 'outL', 0.06], ['hovInL', 'outL', 0.16], ['air1L', 'outL', 0.32], ['air2L', 'outL', 0.48], ['hovOutL', 'outL', 0.62], ['relOutL', 'outL', 0.72], ['outL', 'outL', 0.8], ['outHL', 'outL', 1],
  ['outL', 'inL', 0.12], ['relOutL', 'inL', 0.2], ['hovOutL', 'inL', 0.3], ['air2L', 'inL', 0.45], ['air1L', 'inL', 0.6], ['hovInL', 'inL', 0.76], ['relInL', 'inL', 0.88], ['in', 'end']];
const ex = H.module_(meta, contacts, P, K.kf(meta, kl));
for (const q of Object.values(ex.poses)) for (const j in q.ch) if (/^(hip|knee|ankle)_/.test(j)) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
const rep = K.footScan(ex);
const pk = X.fitMeasure(ex, 'rootTravel', 2);
const F20 = require('./families/b6-20');
let gap = 99; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 500; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 500), contacts); gap = Math.min(gap, F20.shapeGap(W, ['forearm_r', 'hand_r'], ['head', 'jaw', 'thigh_r', 'quad_r']).d); } }
const Wo = L.fk(P.out, contacts), set = H.setKin(ex);
set('Step width', 'setup', `Feet together (ankles ${2 * HALF} cm apart)`); set('Step width', 'peak', `Ankles ${OUT + HALF} cm apart (≈${((OUT + HALF) / require('./families/squat').SHOULDER_W).toFixed(1)}x shoulder width)`);
set('Arms', 'setup', 'By the sides'); set('Arms', 'peak', `Overhead (shoulder elevation ${P.outH.ch.shoulder_r.elev}°)`);
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', `Upright; pelvis shifts ${r1(Math.abs(P.out.root.pos[2]))} cm toward the middle of the wide stance`);
set('Tempo', 'setup', 'Stand 0.4 s'); set('Tempo', 'peak', '0.8 s out, 0.8 s in; right then left');
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[rep.limits.length === 0, `limits ${rep.limits.slice(0, 3)}`], [Math.min(rep.footR[0], rep.footL[0]) > -0.3, `free foot scrapes ${rep.footR[0]} ${rep.footL[0]}`], [gap > -0.5, `arm into the body ${r1(gap)}`]]);
console.log(`Jack Step: wrote ${L.write(ex)} peak ${pk.toFixed(1)} gap ${r1(gap)}\n  ${JSON.stringify(rep)}`);
