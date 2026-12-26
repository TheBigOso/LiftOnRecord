// Peterson Forward Side Step.
// A 20 cm step stands forward-right of the athlete; the
// right foot is on it on the ball of the foot (heel raised about 28 degrees), the left foot on the floor behind-left,
// hands on the hips. Drive up through the right leg: the knee straightens fully while the right heel lowers onto the step;
// the left foot lifts and hovers beside the step; then lower the same way until the left heel taps the floor. Single-leg
// family (single.js) as in author-lateral-step-up.js. The heel-raised step foot is drawn with the family's pitched-foot key
// (ankle target for the ball of the foot on the step: floor rollTarget raised by the step height) and is planted flat at
// the top; the left foot is planted while on the floor. Authored on the right leg (the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');
const H = require('./families/hips');
const X = require('./families/b6-14');
const K = require('./families/b8-27');
const ID = 'peterson-forward-side-step';
const meta = require('./families/b8-27-meta').write(ID);

const F = makeSingle({ toe: 6, half: 9 });
const BH = 20, RX = 26, RZ = 16, LX = -6, LZ = -9, PITCH0 = +(process.env.P0 || 28);
const BALLX = RX + F.BALL_X;                                        // ball of the step foot (fixed on the step)
const fl = (x, z, o = {}) => Object.assign({ c: 'flat', x, z }, o);
// step foot with the heel raised `pitch` degrees, ball of the foot on the step (pitched FK key, weight 0)
const stepFoot = (pitch) => (pitch < 0.5 ? fl(RX, RZ, { lift: BH }) : { c: 'ball', x: r1(RX + +(process.env.BS || 12.2)), z: RZ, lift: BH });
const FLOOR_L = fl(LX, LZ);
const sp = (root, pitch, rf, lf) => ({ root, pitch, spine: { l5: 0, t12: 0, t6: 0 }, feet: { r: rf, l: lf }, arms: F.handsOnHips });
// start: both feet down, left knee nearly straight (root y by bisection on the left knee), pelvis between the feet
const START_PITCH = -12;
const start = (() => { let s = F.rootY(sp([8, 90, 4], START_PITCH, stepFoot(PITCH0), FLOOR_L), 6, 'l'); for (let k = 0; k < 4; k++) { const c = com(F.fk(F.build(s))); s.root[2] = r1(s.root[2] - (c[2] - (LZ + RZ) / 2)); s.root[0] = r1(s.root[0] - (c[0] - (LX + RX) / 2 - 4)); s = F.rootY(s, 6, 'l'); } return s; })();
// on the step: g 0 lift-off (step knee bent, heel up) .. 1 top (knee straight, heel down); centre of mass over the step foot
const K_OFF = +(process.env.KO || 62);
const leftFoot = (g) => fl(r1(LX + 14 * g), r1(LZ + 8 * g), { lift: r1(3 + (BH - 3) * g), w: 0, pitch: r1(40 - 30 * g) });
const onStep = (g) => {
  const rf = stepFoot(g < 0.45 ? PITCH0 : 0);
  let s = F.balanceTall(sp([RX - 8, 100, RZ], r1(-26 + 23 * g), rf, leftFoot(g)), { knee: K_OFF + (4 - K_OFF) * g, cx: RX + 4, cz: RZ, iters: 14 });
  if (g >= 0.3) for (let i = 0; i < 2; i++) { s.feet.l = F.freeFoot(s, 'l', { knee: r1(10 + 12 * g), fwd: r1(6 + 10 * g), dz: -4, zMax: RZ - 14, pitch: r1(30 - 18 * g) }); s = F.balanceTall(s, { knee: K_OFF + (4 - K_OFF) * g, cx: RX + 4, cz: RZ, iters: 8 }); }
  return s;
};
const off = onStep(0);
const mixRoot = (a, b, f) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine });
const roll = (f, pitch) => Object.assign(mixRoot(start, off, f), { feet: { r: stepFoot(PITCH0), l: { c: 'roll', pitch, ballX: LX + F.BALL_X, z: LZ } }, arms: F.handsOnHips });
const poses = { start: F.pose(start), roll20: F.pose(roll(0.35, 20)), roll40: F.pose(roll(0.7, 40)), off: F.pose(off), u30: F.pose(onStep(0.3)), u60: F.pose(onStep(0.6)), u85: F.pose(onStep(0.85)), top: F.pose(onStep(1)),
  l70: F.pose(onStep(0.7)), l40: F.pose(onStep(0.4)), l10: F.pose(onStep(0.1)) };
// heel lowering between the last ball key and the first flat key: blended keys (both step contacts released, FK) with the
// ankle re-aimed so the foot rests on the step top
function heel(a, b, f, pitch) {
  const q = clone(a);
  q.root.pos = a.root.pos.map((v, i) => r1(v + (b.root.pos[i] - v) * f)); q.root.rot = { pitch: r1(a.root.rot.pitch + (b.root.rot.pitch - a.root.rot.pitch) * f) };
  for (const j of Object.keys(a.ch)) if (!/_r$/.test(j) || !/^(hip|knee|ankle)/.test(j)) for (const c in a.ch[j]) if (b.ch[j] && typeof b.ch[j][c] === 'number') q.ch[j][c] = r1(a.ch[j][c] + (b.ch[j][c] - a.ch[j][c]) * f);
  const t = F.rollTarget('r', pitch, BALLX, RZ); t[1] = r1(t[1] + BH);
  const Qm = L.Q, rc = Object.assign(L.legContact('r'), { id: 'roll_r', handRot: Qm.mul(L.footRot(-6), Qm.axis([0, 0, 1], -pitch)).map((v) => +v.toFixed(6)) });
  let o = H.fitLeg(q, 'r', rc, t, { rot: 6 }); delete o.__cost;
  for (const k of ['leg_r', 'ball_r']) o.ik[k] = Object.assign({}, o.ik[k], { weight: 0 });
  o.ik.leg_l = Object.assign({}, a.ik.leg_l, { weight: 0 }); if (o.ik.ball_l) o.ik.ball_l = Object.assign({}, o.ik.ball_l, { weight: 0 });
  return o;
}
poses.h1 = heel(poses.u30, poses.u60, 0.35, 42); poses.h2 = heel(poses.u30, poses.u60, 0.7, 20);
poses.h2d = heel(poses.l40, poses.l70, 0.3, 42); poses.h1d = heel(poses.l40, poses.l70, 0.65, 20);
// the step foot is planted flat (weight 1) only at the top; elsewhere it is a pitched FK key on the same spot
const keyframes = K.kf(meta, [['start', 'setup', 0], ['start', 'setup', 1], ['roll20', 'rise', 0.08], ['roll40', 'rise', 0.16], ['off', 'rise', 0.25], ['u30', 'rise', 0.42], ['h1', 'rise', 0.5], ['h2', 'rise', 0.57], ['u60', 'rise', 0.65], ['u85', 'rise', 0.85], ['top', 'rise', 1],
  ['top', 'top', 1], ['l70', 'lower', 0.25], ['h1d', 'lower', 0.35], ['h2d', 'lower', 0.45], ['l40', 'lower', 0.55], ['l10', 'lower', 0.8], ['off', 'lower', 0.88], ['roll40', 'lower', 0.93], ['roll20', 'lower', 0.97], ['start', 'lower', 1], ['start', 'end']]);
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: [], contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: clone(meta.checks) };
ex.props = [{ id: 'step', kind: 'box', center: [RX + 4, 0, RZ + 2], size: [40, BH, 34] }];

const rep = F.report(ex);
// step foot and body vs the step box; step heel down at the top; free foot clear of the floor while lifted
const B6 = require('./families/b6-13');
let boxPen = 0, boxAt = null, freeMin = 1e9, ballDrift = 0;
{ const tl = L.R.buildTimeline(ex), box = ex.props[0], x0 = box.center[0] - 20, x1 = box.center[0] + 20, z0 = box.center[2] - 17, z1 = box.center[2] + 17;
  for (let i = 0; i <= 600; i++) { const t = ex.timeline.duration * i / 600, pz = tl.pose(t), W = L.R.evalPose(L.rig, pz, ex.contacts);
    for (const id of ['foot_r', 'shank_r', 'calf_r', 'foot_l', 'shank_l', 'calf_l']) { const lp = B6.lowPt(W, id); if (lp[0] > x0 && lp[0] < x1 && lp[2] > z0 && lp[2] < z1 && BH - lp[1] > boxPen) { boxPen = BH - lp[1]; boxAt = [id, +t.toFixed(2)]; } }
    if ((pz.ik.leg_l.weight ?? 1) < 0.5 && (pz.ik.ball_l ? pz.ik.ball_l.weight : 0) < 0.5 && t > 1.2 && t < 3.9) freeMin = Math.min(freeMin, H.bottomOf(W, 'foot_l')); } }
const pk = X.fitMeasure(ex, 'kneeFlexion');
const Ws = F.fk(poses.start), Wt = F.fk(poses.top), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Step-leg knee', 'setup', d(F.kneeOf(Ws, 'r'))); set('Step-leg knee', 'peak', `${d(F.kneeOf(Wt, 'r'))} at the top`);
set('Step-foot heel', 'setup', `Raised ${PITCH0}° (ball of the foot on the ${BH} cm step)`); set('Step-foot heel', 'peak', 'Flat on the step at the top');
set('Pelvis', 'setup', `${r1(Ws.pelvis.p[0])} cm forward, ${r1(Ws.pelvis.p[2])} cm right, ${r1(Ws.pelvis.p[1])} cm high`); set('Pelvis', 'peak', `${r1(Wt.pelvis.p[0])} cm forward, ${r1(Wt.pelvis.p[2])} cm right (over the step foot), ${r1(Wt.pelvis.p[1])} cm high`);
set('Trunk inclination', 'setup', d(F.trunkLean(Ws))); set('Trunk inclination', 'peak', d(F.trunkLean(Wt)));
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s hold, 1.8 s down with a heel tap');
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[boxPen < 0.8, `foot into the step ${r1(boxPen)} ${boxAt}`], [freeMin > 0.5, `free foot touches the floor ${r1(freeMin)}`], [dorsiOf(Ws, 'r') < 34, `dorsi ${r1(dorsiOf(Ws, 'r'))}`]]);
console.log(`Peterson Forward Side Step: wrote ${L.write(ex)} peak ${pk.toFixed(1)} boxPen ${r1(boxPen)} ${boxAt} freeMin ${r1(freeMin)}\n  ${JSON.stringify(rep)} start ${JSON.stringify(start.root)} top ${JSON.stringify(poses.top.root.pos)}`);
if (process.env.DBG) for (const n of Object.keys(poses)) { const W = F.fk(poses[n]); console.log(n, poses[n].root.pos.map(r1).join(','), poses[n].root.rot.pitch, 'kR', r1(F.kneeOf(W, 'r')), 'kL', r1(F.kneeOf(W, 'l')), 'ankR', W.ankle_r.p.map(r1).join(','), 'toeR', W.toe_r.p.map(r1).join(','), 'ftR', r1(H.bottomOf(W, 'foot_r')), 'ftL', r1(H.bottomOf(W, 'foot_l')), JSON.stringify(poses[n].ik.leg_r)); }
