// High Plank to Frog Squat: high
// plank on the balls of the feet, hands under the shoulders. Hop both feet forward to land flat outside the hands (toes
// turned out, knees wide) in a deep frog squat with the hands still planted between the feet and the chest lifted; hold,
// then lean onto the hands and hop the feet back to the plank. Hands: arm contacts planted for the whole loop (constant
// targets). Feet: plank contacts (balls of the feet, b4-floorpush makePushG) and frog contacts (flat, toes out) on the same
// legs, each with a constant target, released (weight 0) for the short hops in which the legs are FK.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B = require('./families/b4-floorpush');
const K = require('./families/b8-27');
const ID = 'high-plank-to-frog-squat';
const meta = require('./families/b8-27-meta').write(ID);

const HAND_X = 46, HAND_Z = +(process.env.HZ || 16);
const F = B.makePushG({ handY: 0, handZ: HAND_Z, ankleZ: 10, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const plank = F.topKey(HAND_X, { topElbow: 8 }).pose;
const HT = { r: plank.ik.arm_r.target.slice(), l: plank.ik.arm_l.target.slice() };
// frog feet: flat, toes out TOE, ankles FZ out from the midline and FX behind the wrists
const TOE = +(process.env.TOE || 30), FZ = +(process.env.FZ || 33), FX = +(process.env.FX || 20);
const frogC = ['r', 'l'].map((s) => Object.assign(H.legC(s, { rot: H.footQ(0, s === 'r' ? -TOE : TOE) }), { id: `frog_${s}`, pole: [Math.cos(TOE * Math.PI / 180), 0.3, (s === 'r' ? 1 : -1) * Math.sin(TOE * Math.PI / 180)] }));
const contacts = F.contacts.concat(frogC);
const FT = { r: [HAND_X - FX, L.ANKLE_H, FZ], l: [HAND_X - FX, L.ANKLE_H, -FZ] };
// frog key: root x / y / pitch so the arms reach the planted hands nearly straight, the pelvis sits PY high and the trunk
// leans forward; legs fitted to the frog contacts
const PY = +(process.env.PY || 34), LEAN = +(process.env.LEAN || 20), BACK = +(process.env.BACK || 10);
function frog(py = PY, lean = LEAN, armEl = +(process.env.AE || 25)) {
  let p = clone(plank);
  p.root.rot = { pitch: -lean, roll: 0 }; p.root.pos = [HAND_X - 25, py, 0];
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: +(process.env.S5 || 22), latFlex: 0 }, spine_t12: { rot: 0, flex: +(process.env.S12 || 18), latFlex: 0 }, spine_t6: { rot: 0, flex: 8, latFlex: 0 }, neck_c7: { rot: 0, flex: -18 }, head_c1: { rot: 0, flex: -20 }, sc_r: { protract: 6, elevate: 4 }, sc_l: { protract: 6, elevate: 4 } });
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 110, abd: 35, rot: -20 }; p.ch[`knee_${s}`] = { flex: 120 }; p.ch[`ankle_${s}`] = { dorsi: 20 }; }
  p.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 }, leg_r: { target: F.AR, weight: 0 }, leg_l: { target: F.AL, weight: 0 }, frog_r: { target: FT.r, weight: 1 }, frog_l: { target: FT.l, weight: 1 } };
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(W.pelvis.p[0] - (FT.r[0] - BACK)) * 2, (W.pelvis.p[1] - py) * 2, Math.max(0, V.len(V.sub(W.shoulder_r.p, HT.r)) - L.reach(armEl)) * 3], (W, q) => [(q.root.rot.pitch + lean) * 0.3]], { iters: 400, contacts });
  s.cost = V.len(V.sub(L.fk(s.pose, contacts).shoulder_r.p, HT.r)) - L.reach(armEl);
  let q = s.pose;
  for (const sd of ['r', 'l']) { q = H.fitLeg(q, sd, frogC.find((c) => c.id === `frog_${sd}`), FT[sd], { rot: sd === 'r' ? TOE : -TOE, abd: 35 }); delete q.__cost; }
  for (const sd of ['r', 'l']) q = B.matchArm(q, sd, contacts);
  q.__cost = s.cost;
  return q;
}
const fg = frog(), fgH = frog(PY - 1.5, LEAN - 1);
const cost = fg.__cost; delete fg.__cost; delete fgH.__cost;
const rel = (q, wLeg, wFrog) => { const r = clone(q); r.ik.leg_r = { target: F.AR.slice(), weight: wLeg }; r.ik.leg_l = { target: F.AL.slice(), weight: wLeg }; r.ik.frog_r = { target: FT.r.slice(), weight: wFrog }; r.ik.frog_l = { target: FT.l.slice(), weight: wFrog }; return r; };
// air: halfway, hips higher, knees tucked (legs FK), arms refitted on the planted hands
function air(f, up) {
  const a = rel(plank, 0, 0), q = clone(a), b = fg;
  q.root.rot = { pitch: r1(a.root.rot.pitch + (b.root.rot.pitch - a.root.rot.pitch) * f - 12 * Math.sin(Math.PI * f)), roll: 0 };
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6', 'neck_c7', 'head_c1', 'sc_r', 'sc_l']) for (const c in b.ch[j]) q.ch[j][c] = r1(a.ch[j][c] + (b.ch[j][c] - a.ch[j][c]) * f);
  const px = a.root.pos[0] + (b.root.pos[0] - a.root.pos[0]) * f;
  const legsAt = (t) => { for (const sd of ['r', 'l']) { q.ch[`hip_${sd}`] = { flex: r1(15 + 115 * t), abd: r1(4 + 26 * t), rot: r1(-15 * t) }; q.ch[`knee_${sd}`] = { flex: r1(15 + 115 * t) }; q.ch[`ankle_${sd}`] = { dorsi: r1(-25 + 35 * t) }; } };
  // shoulders at a slightly bent-arm reach from the planted hands, pelvis travelling forward; the legs tuck (t >= f) until
  // the feet clear the floor by `up` cm
  let o = null;
  for (let t = f; t <= 1.0001; t += 0.05) {
    legsAt(Math.min(1, t));
    const P0 = q.root.rot.pitch;
    o = L.solvePose(q, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(V.len(V.sub(W.shoulder_r.p, HT.r)) - L.reach(+(process.env.AR || 30))) * 3, (W.pelvis.p[0] - px) * 1, Math.min(0, Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'shank_r'), H.bottomOf(W, 'calf_r')) - up) * 2], (W, qq) => [(qq.root.rot.pitch - P0) * +(process.env.PW || 0.1)]], { iters: 300, contacts }).pose;
    const W = L.fk(o, contacts); if (Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'shank_r'), H.bottomOf(W, 'calf_r')) >= up) break;
  }
  for (const sd of ['r', 'l']) o = B.matchArm(o, sd, contacts);
  return o;
}
const poses = { plank: rel(plank, 1, 0), plankRel: rel(plank, 0, 0), a1: air(0.1, 3), a2: air(0.22, 4), a3: air(0.36, 8), a4: air(0.52, 8), a5: air(0.7, 6), a6: air(0.84, 3), a7: air(0.95, +(process.env.U7 || 5)), frogRel: rel(fg, 0, 0), frog: rel(fg, 0, 1), frogH: rel(fgH, 0, 1) };
// the arms of every key are matched to its own pelvis; hands planted
const keyframes = K.kf(meta, [['plank', 'setup', 0], ['plank', 'setup', 1], ['plankRel', 'hopIn', 0.06], ['a1', 'hopIn', 0.16], ['a2', 'hopIn', 0.28], ['a3', 'hopIn', 0.4], ['a4', 'hopIn', 0.53], ['a5', 'hopIn', 0.67], ['a6', 'hopIn', 0.78], ['a7', 'hopIn', 0.88], ['frogRel', 'hopIn', 0.95], ['frog', 'hopIn', 1],
  ['frogH', 'frog', 0.5], ['frog', 'frog', 1], ['frogRel', 'hopOut', 0.05], ['a7', 'hopOut', 0.12], ['a6', 'hopOut', 0.22], ['a5', 'hopOut', 0.33], ['a4', 'hopOut', 0.47], ['a3', 'hopOut', 0.6], ['a2', 'hopOut', 0.72], ['a1', 'hopOut', 0.84], ['plankRel', 'hopOut', 0.94], ['plank', 'hopOut', 1], ['plank', 'end']]);
const ex = H.module_(meta, contacts, poses, keyframes);
for (const q of Object.values(ex.poses)) for (const j in q.ch) if (/^(hip|knee|ankle)_/.test(j)) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 70] }];
ex.checks.plantedContacts = ['arm_r', 'arm_l', 'leg_r', 'leg_l', 'frog_r', 'frog_l'];
const rep = require('./families/core-a').scan(ex, { feet: (W, q) => (q.ik.leg_r.weight < 0.5 && q.ik.frog_r.weight < 0.5 ? Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l')) : 9), dorsi: (W) => H.dorsiOf(W, 'r'), knee: (W) => H.kneeOf(W, 'r') });
const pk = X.fitMeasure(ex, 'trunkFlexion');
const F20 = require('./families/b6-20');
let gap = 99; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 400; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 400), contacts); gap = Math.min(gap, F20.shapeGap(W, ['forearm_r', 'upperarm_r'], ['thigh_r', 'quad_r', 'shank_r', 'calf_r']).d); } }
const Wf = L.fk(poses.frog, contacts), Wp = L.fk(poses.plank, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const st = F.stats(plank);
set('Plank', 'setup', `Trunk ${d(st.bodyAng)} above horizontal, hands ${2 * HAND_Z} cm apart`); set('Plank', 'peak', 'Returned to after each rep');
set('Frog squat', 'setup', '–'); set('Frog squat', 'peak', `Ankles ${2 * FZ} cm apart, toes out ${TOE}°, knees ${d(H.kneeOf(Wf, 'r'))}, pelvis ${r1(Wf.pelvis.p[1])} cm high, trunk ${d(LEAN)} forward`);
set('Hands', 'setup', 'Planted under the shoulders'); set('Hands', 'peak', 'Unchanged (planted between the feet in the squat)');
set('Tempo', 'setup', 'Plank 0.6 s'); set('Tempo', 'peak', '0.9 s hop in, 1.1 s frog squat, 0.9 s hop back');
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[rep.limits.length === 0, `limits ${rep.limits.slice(0, 3)}`], [rep.feet[0] > -0.3, `feet scrape in the hop ${rep.feet[0]}`], [cost < 0.5, `hands out of reach in the frog squat ${cost}`], [rep.dorsi[1] < 35, `dorsi ${rep.dorsi[1]}`], [gap > -4, `arm into the leg ${r1(gap)}`]]);
console.log(`High Plank to Frog Squat: wrote ${L.write(ex)} peak ${pk.toFixed(1)} cost ${cost.toFixed(3)} gap ${r1(gap)}\n  ${JSON.stringify(rep)}\n  frog hip ${JSON.stringify(fg.ch.hip_r)} knee ${fg.ch.knee_r.flex} ankle ${fg.ch.ankle_r.dorsi} pitch ${fg.root.rot.pitch}`);
