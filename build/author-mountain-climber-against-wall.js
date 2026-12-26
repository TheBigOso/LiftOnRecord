// Mountain Climber against Wall.
// Standing incline plank: hands on a wall at about chest height, arms straight,
// feet back so the body leans in one line (about 24 degrees from vertical). Drive the right knee straight up toward the
// chest, step it back, then the left knee; two drives per leg per loop at a running rhythm. Hands planted on the wall;
// each foot is planted (weight 1) while down and released (weight 0) for its drive, channels fitted to the planted leg
// so the switch is seamless (as author-cross-mountain-climber-against-wall.js, without the cross-body turn).
const K = require('./families/b8-24');
const { L, V, r1, clone, both } = K;
const ID = 'mountain-climber-against-wall';
const meta = K.meta({
  id: ID, name: 'Mountain Climber against Wall', url: '',
  aliases: ['Wall mountain climber', 'Standing incline mountain climber', 'Wall knee drive'], bodyPart: 'Waist (abdominals)', secondary: ['Hips (hip flexors)', 'Shoulders'], equipment: ['Body weight', 'Wall'],
  mechanics: 'Compound (incline plank with alternating knee drives)', plane: 'Sagittal', side: 'bilateral', laterality: 'Bilateral, alternating', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: -40, pitch: 12, label: '3/4' } },
  muscles: { target: ['core', ...both('hip_flexors')], synergist: both('obliques', 'quads'), stabilizer: both('serratus', 'ant_deltoid', 'triceps', 'glute_max', 'calves') },
  act: { core: [0.2, 0.45], hip_flexors: [0.1, 0.5], obliques: [0.15, 0.3], quads: [0.08, 0.25], serratus: [0.12, 0.22], ant_deltoid: [0.12, 0.22], triceps: [0.12, 0.2], glute_max: [0.1, 0.2], calves: [0.1, 0.18] },
  notes: { core: 'Rectus abdominis and the deep abdominals hold the body line and help pull each knee up (clinical opinion; Escamilla 2006 for abdominal work).', hip_flexors: 'Drive the knee up toward the chest (Andersson 1997).', obliques: 'Keep the pelvis square as one foot leaves the floor.', quads: 'Rectus femoris helps lift the thigh.', serratus: 'Holds the shoulder blades against the ribs while the hands push the wall (Ludewig 2004).', ant_deltoid: 'Holds the arms out in front.', triceps: 'Keep the elbows straight.', glute_max: 'Keeps the hips from piking.', calves: 'Hold the planted foot steady.' },
  breathing: { pattern: 'Breathe out on each knee drive, in as the foot returns; keep a steady rhythm.', cadence: 'About 0.45 s up, 0.45 s back per knee' },
  rx: { reps: '10-20 each side or 20-40 s', tempo: 'Brisk, controlled', progression: 'Feet farther from the wall, then faster, then floor mountain climbers' },
  phases: [
    { id: 'set', label: 'Lean on the wall', end: 0.5, breath: 'inhale', cue: 'Hands on the wall at chest height, arms straight, feet back so the body leans in one line.', w: 0.25 },
    { id: 'r1In', label: 'Right knee up', end: 0.95, breath: 'exhale', cue: 'Drive the right knee straight up toward the chest.', w: { r: 1, l: 0.6, c: 0.9 } },
    { id: 'r1Out', label: 'Right foot back', end: 1.4, breath: 'inhale', cue: 'Step it back; heels can stay light.', w: 0.35 },
    { id: 'l1In', label: 'Left knee up', end: 1.85, breath: 'exhale', cue: 'Left knee up.', w: { l: 1, r: 0.6, c: 0.9 } },
    { id: 'l1Out', label: 'Left foot back', end: 2.3, breath: 'inhale', cue: 'Foot back; hips stay level.', w: 0.35 },
    { id: 'r2In', label: 'Right knee up', end: 2.75, breath: 'exhale', cue: 'Right knee again.', w: { r: 1, l: 0.6, c: 0.9 } },
    { id: 'r2Out', label: 'Right foot back', end: 3.2, breath: 'inhale', cue: 'Foot back.', w: 0.35 },
    { id: 'l2In', label: 'Left knee up', end: 3.65, breath: 'exhale', cue: 'Left knee again.', w: { l: 1, r: 0.6, c: 0.9 } },
    { id: 'l2Out', label: 'Left foot back', end: 4.1, breath: 'inhale', cue: 'Back to the lean; keep the rhythm.', w: 0.25 },
  ],
  mistakes: [['Hips piking back', 'Keep one line from the head to the heels; brace.'], ['Bending the arms', 'Push the wall away with straight arms.'], ['Feet too close to the wall', 'Walk them back until the body leans.'], ['Holding the breath', 'Breathe with the rhythm.']],
  kin: [['Body line', 'Inclined toward the wall in one line (clinical opinion)'], ['Knee drive', 'Knee up toward the chest, about 90 degrees of hip flexion (clinical opinion)'], ['Hands', 'On the wall at about chest height, arms straight (clinical opinion)'], ['Tempo', 'About 0.45 s per drive and return (clinical opinion)']],
  sources: ['escamilla2006', 'andersson1997', 'ludewig2004', 'oliva2020'],
  safety: { cautions: ['Use a solid wall and a floor that does not slip.'], modify: ['Feet closer to the wall.', 'Slow wall march.'], regressions: ['Wall march.'], progressions: ['Feet farther back.', 'Floor mountain climber.'] },
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});
const W8 = K.wallKit({ lean: 24, footZ: 9, topElbow: 10, handDrop: 6, handOut: 4 });
const top = W8.top;
const free = (p) => { const q = clone(p); q.ik.leg_r.weight = 0; return q; };
function drive(f) {
  const q = free(top);
  q.ch.hip_r = { flex: r1(top.ch.hip_r.flex + 92 * f), abd: r1(top.ch.hip_r.abd * (1 - f)), rot: r1(top.ch.hip_r.rot * (1 - f)) };
  const g = Math.min(1, f * 1.8); q.ch.knee_r = { flex: r1(top.ch.knee_r.flex + 100 * g) }; q.ch.ankle_r = { dorsi: r1(top.ch.ankle_r.dorsi - 25 * f) };
  q.ch.spine_l5 = Object.assign({}, q.ch.spine_l5, { flex: r1((q.ch.spine_l5.flex || 0) + 5 * f) });
  return q;
}
const poses = { top, rel: free(top), mid: drive(0.45), up: drive(1) };
for (const n of ['rel', 'mid', 'up']) poses[n + 'L'] = K.F39.mirrorPose(poses[n]);
const ph = K.phaseT(meta), at = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const list = [['top', 0], ['top', ph.set[1]]];
for (const [i, o, sfx] of [['r1In', 'r1Out', ''], ['l1In', 'l1Out', 'L'], ['r2In', 'r2Out', ''], ['l2In', 'l2Out', 'L']]) list.push(['rel' + sfx, at(i, 0.06)], ['mid' + sfx, at(i, 0.5)], ['up' + sfx, ph[i][1]], ['mid' + sfx, at(o, 0.5)], ['rel' + sfx, at(o, 0.94)], ['top', ph[o][1]]);
const keyframes = K.F39.seq(list);
const ex = K.H.module_(meta, W8.contacts, poses, keyframes);
ex.props = [W8.wallProp()];
const Wt = L.fk(top, W8.contacts), Wu = L.fk(poses.up, W8.contacts);
const set = K.F39.setKin(ex);
set('Body line', `${K.deg(W8.leanOf(Wt))} from vertical (ankles to C7), heels down`, 'Held');
set('Knee drive', 'Feet together on the floor', `Hip ${K.deg(poses.up.ch.hip_r.flex)}, knee ${K.deg(K.H.kneeOf(Wu, 'r'))}; knee ${Math.round(Wu.knee_r.p[1])} cm up`);
set('Hands', `Wrists ${Math.round(W8.HAND.r[1])} cm up, ${Math.round(2 * W8.HAND.r[2])} cm apart; wall ${Math.round(W8.WALL_X)} cm in front of the ankles`, 'Planted');
set('Tempo', 'Set 0.5 s', 'About 0.45 s up and 0.45 s back per knee, two per leg');
let gap = { d: 1e9 };
K.done(ex, ID, { measure: 'hipFlexion', fns: { wall: (W) => { const g = W8.wallGap(W); if (g.d < gap.d) gap = g; return g.d; } }, bad: () => [gap.d < 0 && `body into the wall ${JSON.stringify(gap)}`] });
