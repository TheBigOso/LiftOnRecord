// Medicine Ball Single Leg Balance Around Head Rotation:
// the medicine ball halo on one leg. Balanced on the left
// leg (planted, knee soft), the right knee lifted to hip height, a small (18 cm) medicine ball held in both hands at its
// sides in front of the face. The ball circles the head close to it: past the right ear, behind the head (elbows forward
// and up), past the left ear and back to the front, then the same circle the other way round. Trunk tall and still.
// Authored standing on the left leg; the player mirrors.
// Gear: medicine ball (src/gear/g3attach-balls.js). One-leg stance: b7-16 standLegY; arms: b7-16 armsBall on a circle
// around the head centre (radius and height vary front / sides / back, as author-kettlebell-around-head-rotation.js).
const F = require('./families/b8-50');
const { L, G, B7 } = F;
const { V, R, r1, clone } = L;
const ID = 'medicine-ball-single-leg-balance-around-head-rotation';
const meta = F.meta({
  id: ID, name: 'Medicine Ball Single Leg Balance Around Head Rotation', url: '',
  aliases: ['Single-leg medicine ball halo', 'One-leg ball halo', 'Balance halo with medicine ball'], bodyPart: 'Shoulders (deltoids)', secondary: ['Core', 'Hips', 'Upper back'], equipment: ['Medicine ball'],
  mechanics: 'Compound (shoulder circumduction, balance)', plane: 'Multiplanar', side: 'right', cam: 'threeQuarter',
  muscles: { target: [...G.both('ant_deltoid'), ...G.both('lat_deltoid')], synergist: [...G.both('triceps'), ...G.both('upper_traps'), ...G.both('serratus')], stabilizer: ['core', ...G.both('obliques'), 'glute_med_l', 'glute_max_l', 'calves_l', 'hip_flexors_r'], lengthened: [] },
  notes: { ant_deltoid_r: 'Carry the ball around the head (clinical opinion).', ant_deltoid_l: 'Carry the ball around the head (clinical opinion).', glute_med_l: 'Keeps the pelvis level on the stance leg (clinical opinion).', core: 'Keeps the trunk still as the ball circles (clinical opinion).', hip_flexors_r: 'Hold the knee up (clinical opinion).' },
  breathing: { pattern: 'Breathe steadily; do not hold the breath.', cadence: 'About 3 s per circle' },
  rx: { reps: '5 circles each way, each leg', tempo: 'slow and controlled' },
  phases: [
    { id: 'setup', label: 'On one leg, ball in front', end: 0.6, cue: 'Stand on the left leg, right knee up, ball in front of the face, elbows down.', w: 0.35 },
    { id: 'right', label: 'Past the right ear', end: 1.35, cue: 'Take the ball past the right ear, close to the head.', w: 0.8 },
    { id: 'behind', label: 'Behind the head', end: 2.1, cue: 'Behind the head, elbows forward and up; stay tall.', w: 1 },
    { id: 'left', label: 'Past the left ear', end: 2.85, cue: 'Past the left ear and back to the front.', w: 0.8 },
    { id: 'front', label: 'Front', end: 3.6, cue: 'Ball in front of the face; now reverse the circle.', w: 0.35 },
    { id: 'reverse', label: 'Reverse circle', end: 6.6, cue: 'Same circle the other way; hips level, standing knee soft.', w: 1 },
    { id: 'reset', label: 'Front', end: 7.2, cue: 'Ball in front; repeat, then switch legs.', w: 0.35 },
  ],
  mistakes: [['Ball swinging far from the head', 'Keep it close, just clear of the head.'], ['Trunk leaning with the ball', 'Ribs down, trunk still.'], ['Standing knee locked', 'Keep it soft.'], ['Lifted knee dropping', 'Hold the knee at hip height.']],
  kin: [['Path', 'Circle close around the head, ball behind the head at about crown height (standard coaching)', []], ['Shoulders', 'Full circumduction of both shoulders (clinical opinion)', []], ['Balance', 'Single-leg stance raises hip and trunk stabilizer demand (Behm 2010)', ['behm2010']], ['Tempo', 'About 3 s per circle (clinical opinion)', []]],
  safety: { cautions: ['Use a light ball; stand near a wall in case you lose balance.'], modify: ['Lifted toes touching the floor.'], regressions: ['Dumbbell halo standing on two feet.'], progressions: ['Eyes closed, or stand on a pad.'] },
  act: { ant_deltoid_r: [0.25, 0.6], ant_deltoid_l: [0.25, 0.6], lat_deltoid_r: [0.2, 0.5], lat_deltoid_l: [0.2, 0.5], triceps_r: [0.15, 0.35], triceps_l: [0.15, 0.35], upper_traps_r: [0.15, 0.4], upper_traps_l: [0.15, 0.4], serratus_r: [0.15, 0.35], serratus_l: [0.15, 0.35], core: [0.25, 0.4], obliques_r: [0.2, 0.3], obliques_l: [0.2, 0.3], glute_med_l: [0.35, 0.45], glute_max_l: [0.2, 0.3], calves_l: [0.3, 0.4], hip_flexors_r: [0.3, 0.35] },
  props: [],
  checks: { plantedContacts: ['leg_l'] },
});
const S = B7.standLegY({ leg: () => ({ hip: { flex: 72, abd: 0, rot: 0 }, knee: 90, ankle: -10 }), kneeL: 5 });
const p0 = S.poseAt(0); p0.ch.sc_r = { protract: 6, elevate: 12 }; p0.ch.sc_l = clone(p0.ch.sc_r);
const HC = L.R.shapeWorld(L.fk(p0, S.contacts), F.shapeOf('head')).c;
const BALL = 18, WID = BALL + 3;
const mix3 = (th, f, s, b) => { const c = Math.cos(th * R.DEG); return c >= 0 ? s + (f - s) * c : s + (b - s) * -c; };
// ball centre at circle angle th (0 = in front, 90 = right side, 180 = behind; clockwise seen from above)
const C = (th) => { const r = mix3(th, 30, 30, 27), y = mix3(th, -10, 2, 8); return V.add(HC, [r * Math.cos(th * R.DEG), y, r * Math.sin(th * R.DEG)]); };
let g = { plane: 80, elev: 70, axial: 0, elbow: 110, pron: 0, flex: 0, dev: 0 }, gl = null, worst = 0;
const poses = {}, keyframes = [{ t: 0, pose: 'a0' }, { t: 0.6, pose: 'a0' }], STEP = 20, DT = 3.0 / (360 / STEP);
for (let th = 0; th <= 360; th += STEP) { const q = B7.armsBall(p0, C(th), WID, { side: [0, 0, 1], gR: g, gL: gl || g, cont: 0.03 }); g = B7.gOf(q, 'r'); gl = B7.gOf(q, 'l'); worst = Math.max(worst, q.__err || 0); poses[`a${th}`] = q; if (th > 0) keyframes.push({ t: 0.6 + (th / STEP) * DT, pose: `a${th}` }); }
// the reverse circle retraces the same keys back to the front
for (let th = 360 - STEP; th >= 0; th -= STEP) keyframes.push({ t: 3.6 + ((360 - th) / STEP) * DT, pose: `a${th}` });
keyframes.push({ t: 7.2, pose: 'a0' });
for (const k of keyframes) k.t = +k.t.toFixed(3);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const ball = G.medBall({ d: BALL }); ex.props = ex.props.concat([ball]);
const bp = B7.ballProbe(ball, BALL);
F.finish(ex, { measure: 'shoulderLineIncl', planted: S.planted, probe: bp.probe, log: () => `${bp.str()} armErr ${worst.toFixed(2)}`, gates: () => [[bp.width[1] - bp.width[0] > 1.5, 'hands leave the ball'], [bp.clr < -1, 'ball into the body'], [worst > 1.2, 'arm solve misses']] });
