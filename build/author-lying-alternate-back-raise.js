// Lying Alternate Back Raise:
// prone on a mat, arms straight overhead, legs straight. Lift the chest with the right arm and the
// straight left leg (spine and hip extension, neck long), hold, lower; then the left arm and the right leg. The pelvis
// rests on the mat throughout (root fixed). Built from author-superman.js (prone base, resting solve) with the lift split
// into opposite arm and leg. Bilateral, alternating.
const K = require('./families/b8-24');
const { L, V, Q, r1, clone, both } = K;
const P = require('./families/prone');
const ID = 'lying-alternate-back-raise';
const meta = K.meta({
  id: ID, name: 'Lying Alternate Back Raise', url: '',
  aliases: ['Alternating superman', 'Prone opposite arm and leg raise', 'Prone alternating back extension'], bodyPart: 'Back (spinal extensors)', secondary: ['Hips (glutes)', 'Shoulders (rear delts)'], equipment: ['Body weight', 'Exercise mat'],
  mechanics: 'Compound (spine and hip extension, contralateral)', side: 'bilateral', laterality: 'Bilateral, alternating', cam: 'threeQuarter', camPresets: { threeQuarter: { yaw: 40, pitch: 22, label: '3/4' } },
  muscles: { target: both('spinal_extensors'), synergist: both('glute_max', 'hamstrings'), stabilizer: both('post_deltoid', 'rhomboids_midtrap', 'upper_traps') },
  act: { spinal_extensors: [0.05, 0.55], glute_max: [0.05, 0.45], hamstrings: [0.05, 0.35], post_deltoid: [0.05, 0.35], rhomboids_midtrap: [0.05, 0.3], upper_traps: [0.05, 0.2] },
  notes: { spinal_extensors: 'Lift the chest; opposite arm and leg lifts load the back extensors on both sides with some bias to the lifted-arm side (Kim 2014 for prone exercises).', glute_max: 'Extends the lifted leg.', hamstrings: 'Help extend the hip and keep the knee straight.', post_deltoid: 'Lifts the straight arm.', rhomboids_midtrap: 'Set the shoulder blade of the lifted arm.', upper_traps: 'Help lift the arm overhead.' },
  breathing: { pattern: 'Breathe out as you lift, in as you lower.', cadence: 'About 0.9 s up, 0.5 s hold, 0.8 s down per side' },
  rx: { reps: '8-12 each side', tempo: '1-1-1-0', progression: 'Longer holds, then both arms and legs (superman)' },
  phases: [
    { id: 'setup', label: 'Lie face down', end: 0.6, cue: 'Lie face down, arms straight overhead, legs straight, forehead just off the mat.', w: 0.05 },
    { id: 'liftA', label: 'Right arm, left leg up', end: 1.5, breath: 'exhale', cue: 'Lift the chest with the right arm and the straight left leg; neck long.', w: { c: 0.8, r: 1, l: 0.85 } },
    { id: 'holdA', label: 'Hold', end: 2.0, breath: 'hold', cue: 'Hold; hips stay on the mat.', w: { c: 0.85, r: 1, l: 0.85 } },
    { id: 'lowerA', label: 'Lower', end: 2.8, breath: 'inhale', cue: 'Lower slowly.', w: 0.1 },
    { id: 'pause', label: 'Rest', end: 3.1, cue: 'Brief rest.', w: 0.05 },
    { id: 'liftB', label: 'Left arm, right leg up', end: 4.0, breath: 'exhale', cue: 'Lift the chest with the left arm and the straight right leg.', w: { c: 0.8, l: 1, r: 0.85 } },
    { id: 'holdB', label: 'Hold', end: 4.5, breath: 'hold', cue: 'Hold; eyes on the mat.', w: { c: 0.85, l: 1, r: 0.85 } },
    { id: 'lowerB', label: 'Lower', end: 5.3, breath: 'inhale', cue: 'Lower slowly.', w: 0.1 },
    { id: 'rest', label: 'Rest', end: 5.8, cue: 'Rest; repeat.', w: 0.05 },
  ],
  mistakes: [['Cranking the neck back', 'Look at the mat just ahead; lift with the chest.'], ['Bending the lifted knee', 'Lift a long, straight leg from the hip.'], ['Rolling the hips off the mat', 'Keep both hip bones down.'], ['Lifting too high', 'A few centimetres is enough; no pinching in the low back.']],
  kin: [['Chest lift', 'Chest a few centimetres off the mat (clinical opinion)', ['kim2014']], ['Arm and leg lift', 'Opposite arm and leg a few centimetres up (clinical opinion)'], ['Spine extension', 'Small lumbar and thoracic extension (clinical opinion)'], ['Tempo', 'About 0.9 s up, 0.5 s hold, 0.8 s down (clinical opinion)']],
  sources: ['kim2014', 'mcgill1998', 'callaghan1998'],
  safety: { cautions: ['Low back pain on extension: lift only the arm and leg, keep the chest down.'], modify: ['Arm only or leg only.', 'Pillow under the hips.'], regressions: ['Prone leg lift.', 'Bird dog.'], progressions: ['Longer holds.', 'Superman.'] },
  props: [{ id: 'mat', kind: 'mat', center: [10, 0, 0], size: [200, 0.6, 70] }],
  checks: { stillJoints: ['pelvis'] },
});
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const lowest = (W, ids) => Math.min(...ids.map((id) => P.bottomOf(W, id)));
const BODY = ['chest', 'pecs_r', 'ribcage', 'abdomen', 'pelvis'], THIGH = ['thigh_r', 'quad_r', 'shank_r'];
const NOT_ARMS = L.rig.shapes.map((x) => x.id).filter((id) => !/^(deltoid|upperarm|biceps|forearm|hand|thumb)_/.test(id));
let ANKLE = -62;
function prone({ spine = [0, 0, 0], neck = -10, sc = [0, 6] } = {}) {
  const p = { root: { pos: [0, 12, 0], rot: { yaw: 0, pitch: -90, roll: 0 } }, ch: { spine_l5: { ...z0(), flex: spine[0] }, spine_t12: { ...z0(), flex: spine[1] }, spine_t6: { ...z0(), flex: spine[2] }, neck_c7: { rot: 0, flex: 0 }, head_c1: { rot: 0, flex: 0 } } };
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 0, abd: 3, rot: 0 }; p.ch[`knee_${s}`] = { flex: 2 }; p.ch[`ankle_${s}`] = { dorsi: ANKLE }; p.ch[`sc_${s}`] = { protract: sc[0], elevate: sc[1] }; p.ch[`elbow_${s}`] = { flex: 6 }; p.ch[`shoulder_${s}`] = { plane: 80, elev: 165, axial: 0 }; p.ch[`wrist_${s}`] = { pron: 90, flex: 0, dev: 0 }; }
  P.head(p, neck);
  return p;
}
const lie = (() => {
  const p = prone();
  const s = L.solvePose(p, ['root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.ankle_r.dorsi', 'ch.knee_r.flex'], [
    (W) => [lowest(W, BODY) * 3, lowest(W, THIGH) * 2, lowest(W, ['foot_r']) * 1, Math.min(0, lowest(W, ['foot_r']) + 0.1) * 8, Math.min(0, lowest(W, NOT_ARMS)) * 6],
    (W, q) => [Math.min(0, q.ch.ankle_r.dorsi + 73) * 5, (q.ch.knee_r.flex - 2) * 0.05, Math.min(0, q.ch.knee_r.flex) * 5, Math.max(0, q.ch.hip_r.flex - 3) * 5]]);
  const q = s.pose; for (const j of ['hip', 'ankle', 'knee']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  return q;
})();
ANKLE = lie.ch.ankle_r.dorsi;
const HIP0 = -lie.ch.hip_r.flex;
// one arm: shoulder elevation so the hand hangs `y` cm above the mat, palm down
function armY(p, s, y) {
  const q = L.solvePose(p, [`ch.shoulder_${s}.elev`, `ch.wrist_${s}.pron`], [(W) => [(P.bottomOf(W, `hand_${s}`) - y) * 3], (W) => [(Q.rot(W[`wrist_${s}`].q, [1, 0, 0])[1] + 1) * 6]]).pose;
  q.ch[`shoulder_${s}`] = { plane: 80, elev: r1(q.ch[`shoulder_${s}`].elev), axial: 0 }; { const pr = q.ch[`wrist_${s}`].pron; q.ch[`wrist_${s}`] = { pron: r1(pr - 360 * Math.round((pr - 80) / 360)), flex: 0, dev: 0 }; }
  return q;
}
const rest = armY(armY(clone(lie), 'r', 0), 'l', 0);
// lift with arm `a` and the opposite leg: f = 0..1
function lifted(a, f, extra = 0) {
  const leg = a === 'r' ? 'l' : 'r';
  let p = clone(rest);
  p.ch.spine_l5 = { ...z0(), flex: r1(-5 * f - extra) }; p.ch.spine_t12 = { ...z0(), flex: r1(-5 * f - extra) }; p.ch.spine_t6 = { ...z0(), flex: r1(-3.5 * f) };
  P.head(p, -10 + 4 * f);
  p.ch[`hip_${leg}`] = { flex: r1(-(HIP0 + 11 * f + extra)), abd: 3, rot: 0 };
  p.ch[`sc_${a}`] = { protract: r1(-5 * f), elevate: 8 };
  p = armY(p, a, 12 * f + extra);
  p = armY(p, a === 'r' ? 'l' : 'r', 1.5 * Math.sqrt(f));
  return p;
}
const poses = { rest };
for (const a of ['r', 'l']) { const x = a === 'r' ? 'a' : 'b'; poses[x + '50'] = lifted(a, 0.5); poses[x + '20'] = lifted(a, 0.2); poses[x + 'Top'] = lifted(a, 1); poses[x + 'Hold'] = lifted(a, 1, 0.5); }
const ph = K.phaseT(meta), at = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const keyframes = K.F39.seq([['rest', 0], ['rest', ph.setup[1]], ['a20', at('liftA', 0.2)], ['a50', at('liftA', 0.5)], ['aTop', ph.liftA[1]], ['aHold', ph.holdA[1]], ['a50', at('lowerA', 0.5)], ['a20', at('lowerA', 0.8)], ['rest', ph.lowerA[1]], ['rest', ph.pause[1]],
  ['b20', at('liftB', 0.2)], ['b50', at('liftB', 0.5)], ['bTop', ph.liftB[1]], ['bHold', ph.holdB[1]], ['b50', at('lowerB', 0.5)], ['b20', at('lowerB', 0.8)], ['rest', ph.lowerB[1]], ['rest', ph.rest[1]]]);
const ex = K.H.module_(meta, [], poses, keyframes);
const W0 = L.fk(rest), Wt = L.fk(poses.aTop);
const set = K.F39.setKin(ex);
set('Chest lift', `Chest on the mat (${r1(lowest(W0, ['chest', 'pecs_r', 'pecs_l']))} cm)`, `${r1(lowest(Wt, ['chest', 'pecs_r', 'pecs_l']))} cm off the mat`);
set('Arm and leg lift', 'Resting on the mat', `Right hand ${Math.round(P.bottomOf(Wt, 'hand_r'))} cm, left foot ${Math.round(P.bottomOf(Wt, 'foot_l'))} cm, left knee ${Math.round(Math.min(P.bottomOf(Wt, 'thigh_l'), P.bottomOf(Wt, 'quad_l')))} cm off the mat`);
const sp = (p) => p.ch.spine_l5.flex + p.ch.spine_t12.flex + p.ch.spine_t6.flex;
set('Spine extension', '0°', `${K.deg(-sp(poses.aTop))} in total`);
set('Tempo', '0.6 s rest', '0.9 s up, 0.5 s hold, 0.8 s down per side');
K.done(ex, ID, { measure: 'trunkFlexion' });
