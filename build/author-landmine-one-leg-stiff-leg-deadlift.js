// Landmine One Leg Stiff Leg Deadlift:
// standing on the right leg with the knee nearly straight, facing a landmine pivot on the floor; the left hand
// holds the end of the bar's sleeve beside the thigh (neutral grip, the sleeve running forward from the hand to the
// pivot, one plate on it). Hinge at the right hip with a flat back while the left leg reaches back in line with the trunk,
// until the trunk is close to level; the bar end follows its arc down in front of the standing shin. Drive the hip forward
// to stand tall. Body poses from author-single-leg-dumbbell-romanian-deadlift.js (run with a straighter standing knee and
// captured, b7-09.js runAuthor); the left hand is then moved onto the bar's sphere (216 cm from the pivot; the hanging
// hand position projected along the bar) and the left arm re-solved there with the sleeve pointing at the pivot
// (gear-bars.js landmineObjective; at the top the wrist's deviation limit leaves the sleeve up to about 17 degrees off the
// shaft line). Right foot planted. Authored with the right leg standing (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const G = require('./families/gear-bars');
const X = require('./families/gear-g3-bars');
const K = require('./families/b4-shoulders3');
const H = require('./families/hips');
const C9 = require('./families/b7-09');
const S5 = require('./families/b5-bbsquat');
const meta = require('./meta/landmine-one-leg-stiff-leg-deadlift.json');

const ID = 'landmine-one-leg-stiff-leg-deadlift', ENV = (k, d) => +(process.env[k] ?? d);
const src = C9.runAuthor('single-leg-dumbbell-romanian-deadlift', { K: String(ENV('KS', 8)) });
const EQ = require('./families/equip');
const W0 = L.fk(src.poses.h0, src.contacts);
const hand0 = EQ.gripPoint(W0, 'l', 'handle').p;
const anchor = G.landmineAnchorFor(hand0, { y: G.LM.pivotY, z: r1(hand0[2]) });
const poses = {}, err = {};
let guess = null, worst = { grip: 0, kink: 0 };
const ORDER = Object.keys(src.poses).sort((a, b) => (b === 'settle') - (a === 'settle') || (+b.slice(1) || 0) - (+a.slice(1) || 0));
for (const name of ORDER) { const p0 = src.poses[name];
  const W = L.fk(p0, src.contacts), h = EQ.gripPoint(W, 'l', 'handle').p;
  const s = V.add(anchor, V.scale(X.unit(V.sub(h, anchor)), G.LM.R));
  const gs = [...(guess ? [guess] : []), [p0.ch.shoulder_l.plane, p0.ch.shoulder_l.elev, p0.ch.shoulder_l.axial, p0.ch.elbow_l.flex, p0.ch.wrist_l.pron], [83, 30, -26, 8, 40, -10, 0], [83, 30, -60, 8, 80, -20, 0], [83, 30, 20, 8, 0, -20, 10], [70, 25, -40, 15, 60, -30, 0]];
  const q = X.armToL(p0, s, { grip: 'handle', elbow: W.elbow_l.p, wElbow: 0.1, wristW: 0.01, guesses: gs, extra: [G.landmineObjective(anchor, { side: 'l', w: +(process.env.LW ?? 15) })], contacts: src.contacts });
  err[name] = +q.__err.toFixed(2); delete q.__err; delete q.__cost;
  const st = G.landmineState(L.fk(q, src.contacts), anchor, { side: 'l' });
  worst = { grip: Math.max(worst.grip, Math.abs(st.err)), kink: Math.max(worst.kink, st.kink) };
  guess = X.guessOfL(q); poses[name] = q;
}
const ex = H.module_(meta, src.contacts, poses, src.keyframes);
ex.props = G.landmineProps({ anchor, side: 'l' });
let lm = { kink: 0, dist: 0, clear: { d: 1e9 } };
const rep = K.scanHeld(ex, [], { probe: (W, pz, t) => {
  const s = G.landmineState(W, anchor, { side: 'l' }); lm.kink = Math.max(lm.kink, s.kink); lm.dist = Math.max(lm.dist, Math.abs(s.err));
  const cc = G.landmineClear(W, anchor, { side: 'l' }); if (cc.d < lm.clear.d) lm.clear = { ...cc, d: r1(cc.d), t: +t.toFixed(2) };
} });
// kinematics rows: the base author's measured rows, with the load row rewritten for the landmine
for (const k of ex.exercise.kinematics) { const s = src.exercise.kinematics.find((x) => x.measure === k.measure); if (s) { k.setup = s.setup; k.peak = s.peak; } }
const Wt = L.fk(poses.h0, src.contacts), nb = Object.keys(poses).filter((n) => /^h\d+$/.test(n)).length - 1, Wb = L.fk(poses[`h${nb}`], src.contacts);
const sb = G.landmineState(Wb, anchor, { side: 'l' }), stt = G.landmineState(Wt, anchor, { side: 'l' });
const set = H.setKin(ex);
set('Load position', 'setup', `Bar end in the left hand beside the thigh, ${r1(stt.grip[1])} cm up; pivot ${r1(anchor[0] - Wt.ankle_r.p[0])} cm in front of the standing foot`);
set('Load position', 'peak', `Follows its arc down to ${r1(sb.grip[1])} cm in front of the standing shin (hand on the bar's sphere within ${r1(lm.dist)} cm)`);
require('./families/b8-16').fitMeasure(ex, 'hipFlexion', 4);
const lim = S5.limits(ex);
console.log(`Landmine One Leg Stiff Leg Deadlift: wrote ${L.write(ex)}\n  anchor ${anchor.map(r1)} err ${Math.max(...Object.values(err))} worst ${JSON.stringify(worst)}\n  loop ${JSON.stringify({ kink: r1(lm.kink), dist: r1(lm.dist), clear: lm.clear, floor: rep.floor, slide: rep.slide, jump: rep.jump })} measure ${JSON.stringify(ex.checks.measure)}`);
const fails = [];
if (Math.max(...Object.values(err)) > 0.8) fails.push('hand off its target');
if (lm.dist > 1.5) fails.push(`hand off the bar's arc (${r1(lm.dist)} cm)`);
if (lm.kink > +(process.env.KMAX ?? 18)) fails.push(`sleeve not aligned with the shaft (${r1(lm.kink)} deg)`);
if (lm.clear.d < 0) fails.push(`bar into the body (${lm.clear.id} ${lm.clear.what} at ${lm.clear.t}s)`);
if (rep.slide > 0.05) fails.push('foot slides');
if (rep.floor < -0.5) fails.push('below the floor');
if (Object.keys(lim).length) fails.push(`joint limits ${JSON.stringify(lim)}`);
X.report(ID, fails);
