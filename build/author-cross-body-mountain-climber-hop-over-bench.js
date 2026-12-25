// Cross Body Mountain Climber Hop over Bench:
// an incline plank with the hands on the edge of a 45 cm bench, feet on
// their balls on the floor. The right knee drives across the body toward the left elbow (hip flexion with adduction),
// then the legs switch with a quick hop: the right foot returns as the left knee drives across toward the right elbow;
// two drives per leg per loop. Hips stay level. Built as author-elevated-mountain-climber-with-hands-on-a-bench.js
// (push.js incline plank, b7-21 leg loop) with the knee path turned across the midline. Both sides in one loop.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F7 = require('./families/b7-21');
const { makePush } = require('./families/push');

const ID = 'cross-body-mountain-climber-hop-over-bench';
const meta = G.meta({
  id: ID, name: 'Cross Body Mountain Climber Hop over Bench', url: '',
  aliases: ['Incline cross-body mountain climber', 'Bench cross-body mountain climber', 'Hands-elevated cross mountain climber'], bodyPart: 'Waist', secondary: ['Hip flexors', 'Shoulders'], equipment: ['Flat bench'],
  mechanics: 'Compound (hip flexion with adduction from an incline plank)', plane: 'Transverse', side: 'bilateral', cam: 'side',
  muscles: { target: ['core', ...G.both('hip_flexors')], synergist: [...G.both('obliques', 'quads')], stabilizer: G.both('ant_deltoid', 'serratus', 'triceps', 'pec', 'glute_max'), lengthened: [] },
  notes: { core: 'Braces the plank and helps pull the knee across.', hip_flexors_r: 'Drive the knee toward the chest (clinical opinion).', hip_flexors_l: 'Drive the knee toward the chest (clinical opinion).', obliques_r: 'Pull the knee across the body and keep the hips level (clinical opinion).', obliques_l: 'Pull the knee across the body and keep the hips level (clinical opinion).', quads_r: 'Rectus femoris helps flex the hip (clinical opinion).', quads_l: 'Rectus femoris helps flex the hip (clinical opinion).', ant_deltoid_r: 'Holds the body up on the hands (clinical opinion).', ant_deltoid_l: 'Holds the body up on the hands (clinical opinion).', serratus_r: 'Keeps the shoulder blade against the ribs (Ludewig 2004).', serratus_l: 'Keeps the shoulder blade against the ribs (Ludewig 2004).', triceps_r: 'Keep the elbows straight (clinical opinion).', triceps_l: 'Keep the elbows straight (clinical opinion).', pec_r: 'Support the plank (clinical opinion).', pec_l: 'Support the plank (clinical opinion).', glute_max_r: 'Keeps the hips from piking (clinical opinion).', glute_max_l: 'Keeps the hips from piking (clinical opinion).' },
  sources: ['ludewig2004'],
  breathing: { pattern: 'Breathe steadily and rhythmically; do not hold the breath.', cadence: 'About 0.5 s per knee drive and return' },
  rx: { reps: '10-20 per leg or 20-40 s', tempo: 'Steady, controlled', load: 'Bodyweight', progression: 'Faster rhythm, then a lower surface, then floor mountain climbers' },
  phases: [
    { id: 'setup', label: 'Incline plank', end: 0.6, cue: 'Hands on the bench edge under the shoulders, arms straight, feet back on the balls, body in one line.', w: 0.4 },
    { id: 'r1In', label: 'Right knee across', end: 1.1, breath: 'exhale', cue: 'Drive the right knee across toward the left elbow.', w: 1 },
    { id: 'r1Out', label: 'Right foot back', end: 1.6, breath: 'inhale', cue: 'Step it back to the floor.', w: 0.5 },
    { id: 'l1In', label: 'Hop: left knee across', end: 2.1, breath: 'exhale', cue: 'Switch with a quick hop: left knee across toward the right elbow.', w: 1 },
    { id: 'l1Out', label: 'Left foot back', end: 2.6, breath: 'inhale', cue: 'Back to the plank; hips level.', w: 0.5 },
    { id: 'r2In', label: 'Hop: right knee across', end: 3.1, breath: 'exhale', cue: 'Hop again: right knee across.', w: 1 },
    { id: 'r2Out', label: 'Right foot back', end: 3.6, breath: 'inhale', cue: 'Foot back.', w: 0.5 },
    { id: 'l2In', label: 'Hop: left knee across', end: 4.1, breath: 'exhale', cue: 'Left knee across.', w: 1 },
    { id: 'l2Out', label: 'Left foot back', end: 4.6, breath: 'inhale', cue: 'Foot back; keep the rhythm going.', w: 0.4 },
  ],
  mistakes: [['Hips piking up or sagging', 'Keep the body in one line from the head to the back heel.'], ['Shoulders drifting behind the hands', 'Keep the shoulders over the wrists.'], ['Bouncing the feet', 'Step each foot back with control.'], ['Holding the breath', 'Breathe in a steady rhythm.']],
  kin: [['Hip flexion', 'Driving knee to about 80-100 degrees of hip flexion, crossing the midline (clinical opinion)', []], ['Body line', 'Trunk about 40-50 degrees above horizontal with the hands on a 45 cm bench (clinical opinion)', []], ['Hands', 'On the bench edge under the shoulders, arms straight (clinical opinion)', []], ['Tempo', 'About 0.5 s per drive and return (clinical opinion)', []]],
  safety: { cautions: ['Use a stable bench that cannot slide; non-slip floor.', 'Wrist pain: make fists or hold the bench edge.'], modify: ['Slow alternating knee taps.'], regressions: ['Higher surface (kitchen counter).'], progressions: ['Faster rhythm.', 'Floor mountain climber.'] },
  act: { core: [0.3, 0.55], hip_flexors_r: [0.1, 0.55], hip_flexors_l: [0.1, 0.55], obliques_r: [0.2, 0.35], obliques_l: [0.2, 0.35], quads_r: [0.1, 0.3], quads_l: [0.1, 0.3], ant_deltoid_r: [0.3, 0.4], ant_deltoid_l: [0.3, 0.4], serratus_r: [0.25, 0.35], serratus_l: [0.25, 0.35], triceps_r: [0.2, 0.3], triceps_l: [0.2, 0.3], pec_r: [0.2, 0.3], pec_l: [0.2, 0.3], glute_max_r: [0.15, 0.25], glute_max_l: [0.15, 0.25] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.6, to: 1.1, label: 'Right knee drives in' }],
  checks: { stillJoints: ['pelvis', 'wrist_r', 'wrist_l'], plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});

const BENCH_H = 45, BENCH_W = 30, BENCH_L = 110, HAND_X = 29, HAND_Z = 25, EDGE_IN = 4;
const P = makePush({ handY: BENCH_H, handZ: HAND_Z, ankleZ: 9, footTilt: 0, flarePole: [-1, 0.4, 0.45] });
const top = P.key(HAND_X, { armD: L.reach(6), u: 0 }).pose;
const L0 = F7.legOf(top, 'r'), HIP1 = +(process.env.HIP || 86), KNEE1 = +(process.env.KNEE || 108), ADD1 = +(process.env.ADD || -20), ROT1 = +(process.env.ROT || 0);
const at = (f) => {
  const p = clone(top);
  if (f > 0.001) { p.ik.leg_r.weight = 0; F7.leg(p, 'r', L0.hip.flex + (HIP1 - L0.hip.flex) * f ** 1.5, L0.knee + (KNEE1 - L0.knee) * Math.min(1, f * 2.2), { abd: (L0.hip.abd || 0) + (ADD1 - (L0.hip.abd || 0)) * Math.min(1, f * 1.4), rot: (L0.hip.rot || 0) + (ROT1 - (L0.hip.rot || 0)) * f, dorsi: L0.ankle.dorsi + (-30 - L0.ankle.dorsi) * Math.min(1, f * 2) }); }
  return p;
};
const plan = [['r1In', null, 'r1Out'], ['l1In', null, 'l1Out', true], ['r2In', null, 'r2Out'], ['l2In', null, 'l2Out', true]];
const { poses, keyframes } = F7.loop(meta, at, plan, { n: 3, rest: clone(top) });
const ex = H.module_(meta, P.contacts, poses, keyframes);
const bench = { id: 'bench', kind: 'bench', center: [HAND_X - EDGE_IN + BENCH_W / 2, 0, 0], size: [BENCH_W, BENCH_H, BENCH_L] };
ex.props = [bench];
let footMin = 1e9;
const rep = F7.scan(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], boxes: [bench], skip: /^(hand|thumb)_/, probe: (W, pz) => { if ((pz.ik.leg_r.weight ?? 1) < 0.2) footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const st = P.stats(top), Wk = L.fk(poses.s0top, P.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', 'Both legs straight in the plank'); set('Hip flexion', 'peak', `Driving hip ≈${HIP1}° with ≈${-ADD1}° adduction (knee ${r1(-Wk.knee_r.p[2])} cm past the midline), knee ≈${Math.round(H.kneeOf(Wk, 'r'))}°`);
set('Body line', 'setup', `Trunk ≈${Math.round(st.bodyAng)}° above horizontal`); set('Body line', 'peak', 'Unchanged (hips level)');
set('Hands', 'setup', `Wrists ${2 * HAND_Z} cm apart on the bench edge (${BENCH_H} cm)`); set('Hands', 'peak', 'Unchanged');
set('Tempo', 'setup', '0.6 s plank'); set('Tempo', 'peak', '0.5 s per drive and return with a hop switch, two per leg');
ex.checks.measure = { name: 'hipFlexion', min: HIP1 - 6, max: HIP1 + 6 };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footMin ${r1(footMin)} body ${r1(st.bodyAng)} L0 ${JSON.stringify(L0)}`);
const B620 = require('./families/b6-20'); let legX = 1e9;
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 240; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 240) * ex.timeline.duration), P.contacts); legX = Math.min(legX, B620.shapeGap(W, ['shank_r', 'calf_r', 'foot_r'], ['thigh_l', 'shank_l', 'calf_l', 'foot_l']).d, B620.shapeGap(W, ['shank_l', 'calf_l', 'foot_l'], ['thigh_r', 'shank_r', 'calf_r', 'foot_r']).d); } }
console.log('  leg-leg clearance', r1(legX));
F7.report(ID, rep, [legX < -0.5 && `legs cross through each other ${r1(legX)}`, rep.box.d < -1 && `body into the bench ${JSON.stringify(rep.box)}`, footMin < 0.5 && 'driving foot scuffs the floor']);
