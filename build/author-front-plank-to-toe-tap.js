// Front Plank to Toe Tap: from a high
// plank (hands under the shoulders, feet hip width), drive the hips up and back into a pike while the right hand leaves the
// floor and reaches back toward the left foot; tap as low on the left leg as the hamstrings allow (here the fingertips reach
// the shin), then return the hand to the floor and the hips to the plank. Authored on the right hand (the player mirrors
// it; done alternating in practice). Planted: left hand and both feet (constant IK targets). Each pike key solves the root
// (x, y, pitch) and the lumbar flexion so the straight legs and the straight left arm keep their lengths at a given
// trunk-to-leg angle; the reaching arm is FK, solved so the fingertips land on the left shin.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const S = require('./families/b6-18');
const B = require('./families/b7-30');
const ID = 'front-plank-to-toe-tap';

const meta = B.meta({
  id: ID, name: 'Front Plank to Toe Tap', aliases: ['Plank to opposite toe touch', 'Pike plank toe tap', 'High plank cross toe tap'],
  bodyPart: 'Waist (abdominals, obliques)', secondary: ['Hips (hip flexors)', 'Shoulders'], equipment: ['Body weight', 'Mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (plank to pike with a cross-body reach on one hand)', plane: 'Multiplanar', laterality: 'Alternating (authored on the right hand to the left foot)', side: 'right',
  muscles: { target: ['core', 'obliques*', 'hip_flexors*'], synergist: ['ant_deltoid*', 'serratus*', 'triceps_l', 'quads*'], stabilizer: ['glute_med*', 'lats*', 'pec*', 'upper_traps*'], lengthened: ['hamstrings*', 'calves*'] },
  notes: { core: 'The abdominals flex the trunk toward the legs to lift the hips into the pike (clinical opinion).', 'obliques*': 'The obliques rotate the trunk for the cross-body reach and resist rotation on one hand (clinical opinion).', 'hip_flexors*': 'Hip flexors pull the trunk and legs together into the pike (clinical opinion).', triceps_l: 'The supporting arm stays locked while the body weight shifts onto it (clinical opinion).', 'hamstrings*': 'Hamstrings lengthen in the pike; their flexibility sets how low the hand can reach (clinical opinion).' },
  breathing: ['Breathe out as the hips lift and the hand reaches, breathe in as you return to the plank.', 'About 1.2 s up, short tap, 1.2 s down'],
  rx: ['2-3', '6-10 per side', '1.2 s up, tap, 1.2 s down', '2-3 times a week', 'Lower tap on the leg, then slower reps'],
  phases: [
    ['setup', 'High plank', 0, 0.6, 'natural', 0.5, 'High plank: hands under the shoulders, arms straight, feet hip width, body in one line.'],
    ['pike', 'Pike and reach', 0.6, 1.9, 'exhale', 1, 'Drive the hips up and back and reach the right hand toward the left foot.'],
    ['tap', 'Tap', 1.9, 2.3, 'hold', 1, 'Tap the left shin or toes, legs as straight as is comfortable.'],
    ['return', 'Back to the plank', 2.3, 3.6, 'inhale', 0.6, 'Return the hand to the floor under the shoulder and lower the hips back into the plank.'],
    ['reset', 'Plank', 3.6, 4.2, 'natural', 0.5, 'Hold the plank; switch hands on the next rep.'],
  ],
  mistakes: [['Hips swaying to the side', 'Keep the hips square as they lift.'], ['Bending the support arm', 'Lock the supporting arm and push the floor away.'], ['Sagging back into the plank', 'Return under control to a straight plank.'], ['Forcing a straight-leg toe touch', 'Tap the shin; bend the knees slightly if the hamstrings are tight.']],
  kin: [['Pike', 'Hips lifted well above the plank line (clinical opinion)', []], ['Reach', 'Opposite hand to the shin or toes (clinical opinion)', []], ['Support arm', 'Straight, over the hand (clinical opinion)', []], ['Feet', 'Planted (clinical opinion)', []], ['Tempo', 'Controlled, about 1 s each way (clinical opinion)', []]],
  sources: [],
  safety: { cautions: ['Wrist or shoulder pain on one hand: do the pike without the reach.', 'Low back or hamstring discomfort: tap the knee instead.'], modify: ['Tap the knee or thigh instead of the toes.'], regressions: ['Plank to pike (both hands down).', 'Plank shoulder taps.'], progressions: ['Tap the toes with straight legs.', 'Slower tempo with a pause in the pike.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 35, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } }, planted: ['arm_l', 'leg_r', 'leg_l'], measure: 'hipFlexion',
  props: [{ id: 'mat', kind: 'mat', center: [3, 0, 0], size: [190, 0.6, 62] }],
});

// High plank with feet planted
const PL = P.plank();
const raw = clone(PL.pose); P.head(raw, -14);
const W0r = L.fk(raw, PL.contacts);
const contacts = [
  Object.assign(clone(PL.contacts[0]), { pole: [-0.8, 0.1, 0.4] }), Object.assign(clone(PL.contacts[1]), { pole: [-0.8, 0.1, -0.4] }),
  Object.assign(L.legContact('r'), { pole: [0.3, -1, 0.08], handRot: P.qArr(W0r.ankle_r.q) }), Object.assign(L.legContact('l'), { pole: [0.3, -1, -0.08], handRot: P.qArr(W0r.ankle_l.q) }),
];
raw.ik.leg_r = { target: W0r.ankle_r.p.map(S.r3), weight: 1 }; raw.ik.leg_l = { target: W0r.ankle_l.p.map(S.r3), weight: 1 };
const plank0 = P.fitAll(raw, contacts);
for (const s of ['r', 'l']) if (plank0.ch[`wrist_${s}`].pron <= -179.5) plank0.ch[`wrist_${s}`].pron = 180;
const W0 = L.fk(plank0, contacts);
const AR = plank0.ik.leg_r.target, AL = plank0.ik.leg_l.target, WL = plank0.ik.arm_l.target, WR = plank0.ik.arm_r.target;
const LEG = V.len(V.sub(W0.hip_r.p, W0.ankle_r.p)) - 0.4, ARML = V.len(V.sub(W0.shoulder_l.p, W0.wrist_l.p)) - 0.4;
const trunkLeg = (W) => 180 - V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(W.ankle_r.p, W.hip_r.p)); // 0 = straight plank line
const tl0 = trunkLeg(W0);
function pike(rise, rot = 0) {
  const q = clone(plank0); q.ik.arm_r.weight = 0; q.ch.spine_t12.rot = r1(rot * 0.45); q.ch.spine_t6.rot = r1(rot * 0.55); q.ch.spine_l5.rot = 0;
  const r = L.solvePose(q, ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.hip_l.flex', 'ch.spine_l5.flex', 'ch.spine_t12.flex'], [
    (W) => [(V.len(V.sub(W.hip_r.p, AR)) - LEG) * 4, (V.len(V.sub(W.hip_l.p, AL)) - LEG) * 4, (V.len(V.sub(W.shoulder_l.p, WL)) - ARML) * 4, (W.pelvis.p[1] - W0.pelvis.p[1] - rise) * 1],
    (W, p) => [(p.ch.spine_l5.flex - 0.6 * rise) * 0.1, (p.ch.spine_t12.flex - 0.45 * rise) * 0.1, Math.max(0, p.ch.spine_t12.flex - 29) * 3, Math.max(0, p.ch.spine_l5.flex - 44) * 3, (p.ch.hip_r.flex - p.ch.hip_l.flex) * 1],
  ], { iters: 500, contacts });
  const p = r.pose; p.ik.arm_r.weight = 0; if (process.env.DBG) { const W = L.fk(p, contacts); console.log('pike', rise, r.cost.toFixed(3), r1(V.len(V.sub(W.hip_r.p, AR)) - LEG), r1(V.len(V.sub(W.shoulder_l.p, WL)) - ARML), r1(W.pelvis.p[1] - W0.pelvis.p[1]), JSON.stringify(p.root), p.ch.spine_l5.flex); }
  let out = P.fitAll(p, contacts);
  const gl = [{ shoulder_l: clone(plank0.ch.shoulder_l), elbow_l: clone(plank0.ch.elbow_l), wrist_l: clone(plank0.ch.wrist_l) }, { shoulder_l: { plane: 90, elev: 150, axial: 0 }, elbow_l: { flex: 5 } }, { shoulder_l: { plane: 60, elev: 160, axial: 40 }, elbow_l: { flex: 5 } }, { shoulder_l: { plane: 120, elev: 160, axial: -40 }, elbow_l: { flex: 5 } }];
  out = H.fitArm(out, 'l', contacts[1], WL, gl); delete out.__cost; out.__cost = r.cost;
  for (const sd of ['r', 'l']) { for (const c of ['flex', 'abd', 'rot']) out.ch[`hip_${sd}`][c] = r1(L.wrap(out.ch[`hip_${sd}`][c])); out.ch[`knee_${sd}`].flex = r1(L.wrap(out.ch[`knee_${sd}`].flex)); out.ch[`ankle_${sd}`].dorsi = r1(L.wrap(out.ch[`ankle_${sd}`].dorsi)); }
  return out;
}
// right arm FK: fingertips (handtip) to a target, arm as straight as possible
function reachTo(p, tgt, guess, joint = 'handtip_r') {
  let best = null;
  for (const g of guess) {
    const q = clone(p); B.arm(q, 'r', g, 10, [90, 0, 0]);
    const paths = ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial', 'ch.elbow_r.flex'].concat(joint === 'wrist_r' ? [] : ['ch.wrist_r.pron', 'ch.wrist_r.flex']);
    const r = L.solvePose(q, paths, [
      (W) => V.sub(W[joint].p, tgt).map((v) => v * 3),
      (W, qq) => [qq.ch.elbow_r.flex * 0.02, (joint === 'wrist_r' ? 0 : qq.ch.wrist_r.flex * 0.01), Math.max(0, -58 - qq.ch.shoulder_r.plane) * 5, Math.max(0, qq.ch.shoulder_r.plane - 138) * 5, Math.max(0, 2 - qq.ch.shoulder_r.elev) * 5, Math.max(0, qq.ch.elbow_r.flex - 148) * 5, Math.max(0, -qq.ch.elbow_r.flex) * 5, Math.max(0, Math.abs(qq.ch.wrist_r.flex) - 70) * 5]], { iters: 400, contacts });
    if (!best || r.cost < best.cost) best = r;
  }
  const out = best.pose; for (const [j, c] of [['shoulder_r', 'axial'], ['wrist_r', 'pron']]) out.ch[j][c] = r1(L.wrap(out.ch[j][c]));
  const W = L.fk(out, contacts); out.__err = V.len(V.sub(W[joint].p, tgt));
  return out;
}
const PIKE = +(process.env.RISE || 28);
const ROT = -24;
const top0 = pike(PIKE, ROT);
const Wp = L.fk(top0, contacts);
// lowest point on the left shin (front surface, toward the body midline) that the fingertips reach
const shinPt = (W, s) => s <= 1 ? V.add(V.add(W.ankle_l.p, V.scale(V.sub(W.knee_l.p, W.ankle_l.p), s)), [-5, 0, 3]) : V.add(V.add(W.knee_l.p, V.scale(V.sub(W.hip_l.p, W.knee_l.p), s - 1)), [-6, 0, 3]);
const G = [[100, 60, 0], [90, 40, -60], [120, 50, 60], [60, 30, 0], [130, 70, -30]];
let tap = null, sTap = null;
// fingertips onto a point on the leg: the wrist goes 17 cm short of it along the shoulder-to-point line, hand in line
function tapAt(pt) {
  const S = Wp.shoulder_r.p, u = V.norm(V.sub(pt, S));
  const q = reachTo(top0, V.sub(pt, V.scale(u, 17)), G, 'wrist_r');
  q.ch.wrist_r = { pron: 90, flex: 0, dev: 0 };
  const W = L.fk(q, contacts); q.__err = V.len(V.sub(W.handtip_r.p, pt));
  return q;
}
for (const s of [0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95, 1.05, 1.15, 1.25, 1.35]) { const q = tapAt(shinPt(Wp, s)); if (q.__err < 2.5) { tap = q; sTap = s; break; } }
if (!tap) { sTap = 1.4; tap = tapAt(shinPt(Wp, 1.4)); }
const chOf = (q) => [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial];
const HAND0 = W0.handtip_r.p;
let seeds = [chOf(plank0), ...G];
function between(u, lift) {
  const p = pike(PIKE * u, ROT * u), Wb = L.fk(p, contacts);
  const WT = L.fk(tap, contacts).wrist_r.p;
  const tgt = V.add(V.add(V.scale(WR, 1 - u), V.scale(WT, u)), [0, lift, 0]);
  const q = reachTo(p, tgt, seeds, 'wrist_r'); seeds = [chOf(q), ...G];
  return q;
}
const peel = between(0.12, 8), mid = between(0.5, 14), late = between(0.82, 6);
const wb = (a, b, f) => ({ pron: r1(a.pron + L.wrap(b.pron - a.pron) * f), flex: r1(a.flex + (b.flex - a.flex) * f), dev: r1((a.dev || 0) + ((b.dev || 0) - (a.dev || 0)) * f) });
peel.ch.wrist_r = wb(plank0.ch.wrist_r, tap.ch.wrist_r, 0.1); mid.ch.wrist_r = wb(plank0.ch.wrist_r, tap.ch.wrist_r, 0.55); late.ch.wrist_r = wb(plank0.ch.wrist_r, tap.ch.wrist_r, 0.85);
const errs = { tap: r1(tap.__err), peel: r1(peel.__err), mid: r1(mid.__err), late: r1(late.__err), pikeCost: +top0.__cost.toFixed(4) };
const hold = clone(tap);
const poses = { plank: plank0, peel, mid, late, tap, hold };
for (const p of Object.values(poses)) { delete p.__err; delete p.__cost; }
// unwrap arm channels along the sequence
const seq = ['plank', 'peel', 'mid', 'late', 'tap'];
for (const c of [['shoulder_r', 'axial'], ['wrist_r', 'pron'], ['shoulder_r', 'plane']]) for (let i = 1; i < seq.length; i++) { const a = poses[seq[i - 1]].ch[c[0]][c[1]] ?? 0; const q = poses[seq[i]]; let x = q.ch[c[0]][c[1]]; while (x - a > 180) x -= 360; while (x - a < -180) x += 360; q.ch[c[0]][c[1]] = r1(x); }
poses.hold = clone(poses.tap);
// the right hand is planted (IK) in the plank and peel-off happens between plank and peel
const keyframes = [[0, 'plank'], [0.6, 'plank'], [0.9, 'peel'], [1.4, 'mid'], [1.7, 'late'], [1.9, 'tap'], [2.3, 'hold'], [2.55, 'late'], [2.9, 'mid'], [3.35, 'peel'], [3.6, 'plank'], [4.2, 'plank']].map(([t, pose]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
let armMin = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_l', 'leg_r', 'leg_l'], probe: (W, pz) => { if (pz.ik.arm_r.weight < 0.999) armMin = Math.min(armMin, H.bottomOf(W, 'hand_r'), H.bottomOf(W, 'forearm_r')); } });
const Wt = L.fk(tap, contacts);
const set = H.setKin(ex);
set('Pike', 'setup', `Plank line (trunk-to-leg ${S.deg(tl0)} off straight)`); set('Pike', 'peak', `Trunk-to-leg angle ${S.deg(180 - trunkLeg(Wt))}, hips ${r1(Wt.pelvis.p[1] - W0.pelvis.p[1])} cm higher`);
set('Reach', 'setup', 'Right hand under the shoulder'); set('Reach', 'peak', sTap <= 1 ? `Right fingertips on the left shin, ${Math.round(sTap * 100)}% of the way from the ankle to the knee` : `Right fingertips just above the left knee (straight-leg pike; tight hamstrings limit the reach)`);
set('Support arm', 'setup', 'Straight'); set('Support arm', 'peak', `Straight (${r1(ARML)} cm shoulder to wrist)`);
set('Feet', 'setup', 'Hip width, on the balls of the feet'); set('Feet', 'peak', 'Planted');
set('Tempo', 'setup', '0.6 s plank'); set('Tempo', 'peak', '1.3 s up, 0.4 s tap, 1.3 s down');
B.setMeasure(ex, 'hipFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ errs, sTap, slide: rep.slide, floor: rep.floor, floorAt: rep.floorAt, armMin: r1(armMin), hip: [rep.hipFlexR, rep.hipFlexL], jump: B.jumps(ex), lim: B.limits(poses) })}`);
B.fail(ID, [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', armMin < -0.4 && 'reaching arm through the floor', errs.tap > 3 && 'hand does not reach the leg', B.limits(poses).length && 'limits']);
