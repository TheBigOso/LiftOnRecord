// Crab Twist Toe Touch. Crab
// position: knees bent about 90 degrees, feet flat (planted), hands on the floor behind the shoulders with the fingers
// forward (planted), hips lifted. Kick the right leg up nearly straight and reach the left hand across to touch the right
// toes, the trunk twisting toward the leg; return both to the floor, then the left leg and right hand. The free hand and
// foot are released (weight 0) with channels fitted to their planted solve first (built on author-crab-knee-to-elbow.js:
// b7-39 body, core-a fitLeg / plantHands).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const M = require('./families/b8-58');
const meta = M.fromMeta('crab-knee-to-elbow', {
  id: 'crab-twist-toe-touch', name: 'Crab Twist Toe Touch', url: '',
  aliases: ['Crab toe touch', 'Crab kick with opposite toe touch', 'Reverse tabletop toe tap'],
  ex: { mechanics: 'Compound (crab hold with a straight-leg kick and cross-body reach)', secondaryBodyParts: ['Shoulders', 'Hips (glutes, hip flexors)', 'Triceps'],
    breathing: { pattern: 'Breathe out as the hand reaches the toes, in as you return.', cadence: 'About 1.4 s per side' },
    safety: { cautions: ['Wrist or shoulder pain with the hands behind: turn the fingers out or keep the hips lower.', 'Tight hamstrings: kick lower and touch the shin.', 'Stop if you feel sharp, radiating or nerve-type pain.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Touch the shin or knee instead of the toes.', 'Hips lower.'], regressions: ['Crab hold.', 'Crab knee to elbow.'], progressions: ['Higher kick.', 'Slower tempo with a pause at the touch.'] },
    muscles: { target: ['core', 'obliques_r', 'obliques_l', 'hip_flexors_r', 'hip_flexors_l'], synergist: ['quads_r', 'quads_l', 'triceps_r', 'triceps_l', 'post_deltoid_r', 'post_deltoid_l'], stabilizer: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l'], lengthened: ['hamstrings_r', 'hamstrings_l'] },
    muscleNotes: { core: 'Holds the hips up and curls the trunk toward the kick (clinical opinion).', obliques_r: 'Twist the trunk toward the kicking leg (clinical opinion).', obliques_l: 'Twist the trunk toward the kicking leg (clinical opinion).', hip_flexors_r: 'Kick the straight leg up (clinical opinion).', hip_flexors_l: 'Kick the straight leg up (clinical opinion).', quads_r: 'Keep the kicking knee straight (clinical opinion).', quads_l: 'Keep the kicking knee straight (clinical opinion).', triceps_r: 'Support arm stays straight (clinical opinion).', triceps_l: 'Support arm stays straight (clinical opinion).', post_deltoid_r: 'Holds the support shoulder behind the trunk (clinical opinion).', post_deltoid_l: 'Holds the support shoulder behind the trunk (clinical opinion).', glute_max_r: 'Keeps the hips lifted (Escamilla 2016).', glute_max_l: 'Keeps the hips lifted (Escamilla 2016).', hamstrings_r: 'Stretched by the straight-leg kick (clinical opinion).', hamstrings_l: 'Stretched by the straight-leg kick (clinical opinion).' } },
  cues: ['Sit with the knees bent, feet flat, hands on the floor behind the shoulders, fingers forward; lift the hips off the floor (crab).', 'Kick the right leg up nearly straight and reach the left hand across to the right toes.', 'Touch the toes; the trunk turns toward the leg.', 'Return the hand and the foot to the floor.', 'Kick the left leg and reach the right hand to it.', 'Touch.', 'Return to the crab.', 'Hips stay up; repeat.'],
  phases: [['crab', 'Crab position', 0.6, 'inhale'], ['driveR', 'Right kick, left hand to toes', 1.2, 'exhale'], ['holdR', 'Touch', 1.4, 'hold'], ['backR', 'Back to crab', 2.0, 'inhale'], ['driveL', 'Left kick, right hand to toes', 2.6, 'exhale'], ['holdL', 'Touch', 2.8, 'hold'], ['backL', 'Back to crab', 3.4, 'inhale'], ['rest', 'Hold', 3.8, 'natural']],
  kin: [['Hips', 'Lifted off the floor in the crab (clinical opinion)'], ['Toe touch', 'Straight leg kicked up, opposite hand reaches the toes (from the exercise name)'], ['Support', 'Two points of contact (one hand, one foot) during each touch (clinical opinion)'], ['Tempo', 'About 1.4 s per side (clinical opinion)']],
  mistakes: [['Hips sagging to the floor', 'Keep the hips lifted between reps.'], ['Bending the kicking knee a lot', 'Kick the leg up nearly straight; touch the shin if needed.'], ['Reaching only with the arm', 'Twist the trunk toward the leg.']],
});
const acts = meta.activation; acts.hip_flexors_r = acts.hip_flexors_r.map(([t, v]) => [t, +(v * 1.15).toFixed(2)]); acts.hip_flexors_l = acts.hip_flexors_r;
const TRUNK = 30, FLEX = 18, WIDE = 24, FOOT_Z = 13;
const HC = C.handContacts().map((c) => Object.assign(c, { pole: [1, 0.2, c.id.endsWith('_r') ? 0.4 : -0.4] }));
const FC = C.footContacts();
const contacts = [...HC, ...FC];
let p = F.body({ trunk: TRUNK, curl: { l5: 2, t12: 3, t6: 2 }, neck: 14, legs: { r: { thigh: 20, knee: 90 }, l: { thigh: 20, knee: 90 } }, ground: false });
// pelvis height so the shoulders sit at 88 % of the arm reach above the palms
const rr = L.reach(FLEX);
for (let i = 0; i < 30; i++) { const W = L.fk(p), dy = W.shoulder_r.p[1] - 2.6 - 0.88 * rr; if (Math.abs(dy) < 0.05) break; p.root.pos[1] = r1(p.root.pos[1] - dy); }
let W = L.fk(p);
const S = W.shoulder_r.p, dy = S[1] - 2.6, hx = Math.sqrt(Math.max(0, rr * rr - dy * dy - WIDE * WIDE));
const HT = { r: [r1(S[0] - hx), 3.2, r1(S[2] + WIDE)] }; HT.l = [HT.r[0], 3.2, -HT.r[2]];
const legD = Math.hypot(40.6, 42.9) - 1, hy = W.hip_r.p[1] - L.ANKLE_H;
const FT = { r: [r1(W.hip_r.p[0] + Math.sqrt(legD * legD - hy * hy)), L.ANKLE_H, FOOT_Z] }; FT.l = [FT.r[0], L.ANKLE_H, -FOOT_Z];
p.ch.sc_r = { protract: -4, elevate: 4 }; p.ch.sc_l = clone(p.ch.sc_r);
for (const s of ['r', 'l']) p = C.fitLeg(p, s, FT[s], FC);
p = C.plantHands(p, HT, HC);
p.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 }, leg_r: { target: FT.r, weight: 1 }, leg_l: { target: FT.l, weight: 1 } };
for (const s of ['r', 'l']) p = F.matchArm(p, s, contacts);
const crab = p;
// right leg kicks up nearly straight, left hand reaches to the toes (both released)
const KICK = +(process.env.KICK || 69), ABD = +(process.env.ABD || -18);
function touch(f, seed) {
  let q = clone(crab);
  q.ik.leg_r.weight = 0; q.ik.arm_l.weight = 0;
  q.ch.hip_r = { flex: r1(crab.ch.hip_r.flex + KICK * f), abd: r1(ABD * f), rot: r1(-4 * f) };
  q.ch.knee_r = { flex: r1(crab.ch.knee_r.flex + (8 - crab.ch.knee_r.flex) * f) }; q.ch.ankle_r = { dorsi: r1(crab.ch.ankle_r.dorsi - 25 * f) };
  for (const j of ['spine_t12', 'spine_t6']) q.ch[j] = Object.assign({}, q.ch[j], { rot: r1((+(process.env.ROT || 20)) * f), flex: r1(q.ch[j].flex + (+(process.env.SF || 8)) * f) });
  q.ch.neck_c7 = Object.assign({}, q.ch.neck_c7, { flex: r1((q.ch.neck_c7.flex || 0) + 6 * f) });
  const Wq = L.fk(q, contacts), K = V.scale(V.add(Wq.toe_r.p, Wq.ankle_r.p), 0.5), A = HT.l;
  const tgt = V.add(V.add(A, V.scale(V.sub(V.add(K, [-3, 0, -5]), A), f)), [0, 30 * f * (1 - f), -20 * f * (1 - f)]);
  if (seed) { q.ch.shoulder_l = clone(seed.ch.shoulder_l); q.ch.elbow_l = clone(seed.ch.elbow_l); }
  q = F.armTo(q, 'l', tgt, { seeds: f < 0.9 ? [[60, 60, -140, 40], [20, 70, -150, 40], [90, 50, -130, 40], [0, 45, -150, 30]] : [], axialW: 0.2, elbow: f < 0.9 ? 40 : null }); delete q.__cost;
  return q;
}
const rel = (() => { let q = clone(crab); q.ik.leg_r.weight = 0; q.ik.arm_l.weight = 0; q = F.armTo(q, 'l', V.add(HT.l, [0, 2.0, 0]), { axialW: 0.2 }); delete q.__cost; return q; })();
const mid = touch(0.45), up = touch(1, mid);
const poses = { crab, rel, mid, up, upH: touch(1.04, up) };
for (const n of ['rel', 'mid', 'up', 'upH']) poses[n + 'L'] = F.mirrorPose(poses[n]);
const ph = F.phaseT(meta), tt = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const keyframes = F.seq([['crab', 0], ['crab', ph.crab[1]], ['rel', ph.crab[1] + 0.03], ['mid', tt('driveR', 0.45)], ['up', ph.driveR[1]], ['upH', ph.holdR[1]], ['mid', tt('backR', 0.55)], ['rel', ph.backR[1] - 0.03], ['crab', ph.backR[1]],
  ['relL', ph.backR[1] + 0.03], ['midL', tt('driveL', 0.45)], ['upL', ph.driveL[1]], ['upHL', ph.holdL[1]], ['midL', tt('backL', 0.55)], ['relL', ph.backL[1] - 0.03], ['crab', ph.backL[1]], ['crab', ph.rest[1]]]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
ex.checks.plantedContacts = ['arm_r', 'arm_l', 'leg_r', 'leg_l'];
ex.checks.stillJoints = ['pelvis'];
F.hipMeasure(ex, 5, 5);
const rep = C.scan(ex, { hips: (W2) => C.minOf(W2, ['pelvis', 'buttock_r', 'buttock_l']), hand: (W2) => C.minOf(W2, ['hand_l', 'thumb_l']) });
const Wc = L.fk(crab, contacts), Wu = L.fk(poses.upH, contacts), set = F.setKin(ex), d = F.deg;
set('Hips', `Buttocks ${Math.round(rep.hips[0])} cm off the floor; trunk ${d(C.trunkFromFloor(Wc))} from the floor`, 'Held');
set('Toe touch', `Knees ${d(C.kneeOf(Wc, 'r'))}, feet flat`, `Kicking hip ${d(poses.upH.ch.hip_r.flex)}, knee ${d(C.kneeOf(Wu, 'r'))}; left wrist ${Math.round(V.len(V.sub(Wu.toe_r.p, Wu.wrist_l.p)))} cm from the right toes`);
set('Support', 'Two hands, two feet', 'One hand and one foot during each touch');
set('Tempo', 'Crab 0.6 s', 'About 1.4 s per side');
F.finish('Crab Twist Toe Touch', ex, rep, [rep.hand[0] < -0.5 && 'hand through the floor']);
console.log('  crab root', JSON.stringify(crab.root), 'hands', JSON.stringify(HT), 'feet', JSON.stringify(FT), 'wrist err', V.len(V.sub(L.fk(crab).wrist_r.p, HT.r)).toFixed(2), 'toe-wrist', V.len(V.sub(Wu.toe_r.p, Wu.wrist_l.p)).toFixed(1), 'toe-tip', V.len(V.sub(Wu.toe_r.p, Wu.handtip_l.p)).toFixed(1), 'toeY', Wu.toe_r.p[1].toFixed(1));
