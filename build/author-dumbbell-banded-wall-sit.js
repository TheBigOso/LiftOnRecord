// Dumbbell Banded Wall Sit: back flat on a wall, feet
// about shoulder width and one thigh length out, a mini band just above both knees, one dumbbell held upright against the
// chest with both hands (goblet hold). Slide down until the thighs are level (knees about 90 degrees, shins vertical),
// hold for 5 s while pressing the knees out against the band, slide back up. Body from the squat family exactly as
// author-bodyweight-wall-squat.js (feet planted, wall face at the rig's rearmost back point); goblet arms and dumbbell
// from b3-legs (as in author-dumbbell-goblet-squat.js); GA.bandLoop around the knees. Bilateral.
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const F = require('./families/squat');
const B = require('./families/b3-legs');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const K = require('./families/b7-08');

const m = K.meta({ band: false,
  id: 'dumbbell-banded-wall-sit', name: 'Dumbbell Banded Wall Sit', url: '',
  aliases: ['Goblet banded wall sit', 'Weighted wall sit with mini band', 'Dumbbell wall squat hold with knee band'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes, gluteus medius)'],
  equipment: ['Dumbbell', 'Resistance band (mini loop above the knees)', 'Wall'], mechanics: 'Compound (isometric squat hold)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter', camPresets: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } }, difficulty: 'Intermediate',
  muscles: { target: ['quads_r', 'quads_l'], synergist: ['glute_max_r', 'glute_max_l', 'glute_med_r', 'glute_med_l'], stabilizer: ['hamstrings_r', 'hamstrings_l', 'adductors_r', 'adductors_l', 'calves_r', 'calves_l', 'core', 'biceps_r', 'biceps_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  notes: { quads_r: 'Hold the knees at about 90 degrees; the wall squat intensity is set by knee angle (Goldring 2014).', glute_max_r: 'Holds the hips (clinical opinion).', glute_med_r: 'Presses the knees out against the band (clinical opinion).', hamstrings_r: 'Co-contract to steady the knee (Lee 2022).', adductors_r: 'Steady the thighs (clinical opinion).', calves_r: 'Steady the ankles (clinical opinion).', core: 'Keeps the back flat on the wall under the dumbbell (clinical opinion).', biceps_r: 'Hold the dumbbell at the chest (clinical opinion).', ant_deltoid_r: 'Hold the dumbbell at the chest (clinical opinion).' },
  breathing: { pattern: 'Breathe steadily through the hold; never hold the breath.', cadence: '2 s down, 5 s hold, 1.5 s up' },
  rx: { sets: '2-4', reps: '1 hold of 20-45 s', tempo: '2 s down, hold, 1.5 s up', progression: 'Longer hold, heavier dumbbell or a stronger band' },
  ph: [['On the wall', 1.0, 'Back flat on the wall, band above the knees, dumbbell upright at the chest.'], ['Slide down', 2.0, 'Slide down the wall until the thighs are level and the shins vertical.', 'inhale'], ['Hold', 5.0, 'Hold; press the knees out against the band, back flat, breathe steadily.', 'natural'], ['Slide up', 1.5, 'Push through the heels and slide back up.', 'exhale'], ['Reset', 0.5, 'Stand tall on the wall; repeat.']],
  mistakes: [['Knees caving in', 'Press the knees out against the band, over the middle toes.'], ['Feet too close to the wall', 'Ankles under the knees, shins vertical at the bottom.'], ['Back peeling off the wall', 'Keep the head, shoulders and hips on the wall.'], ['Holding the breath', 'Breathe steadily.']],
  kin: [['Knee flexion', 'About 90 degrees held; wall-squat intensity rises with knee angle (Goldring 2014)', ['goldring2014']], ['Hip flexion', 'About 90 degrees at the bottom (clinical opinion)', []], ['Trunk inclination', 'Upright against the wall (clinical opinion)', []], ['Band', 'Mini loop above both knees (elastic resistance, Andersen 2010)', ['andersen2010']], ['Dumbbell', 'Goblet hold at the chest (clinical opinion)', []], ['Tempo', 'Isometric hold (clinical opinion)', []]],
  safety: { cautions: ['Check the band for nicks before use.', 'Knee pain: hold higher (less knee bend).', 'Raised blood pressure: hold shorter and keep breathing.'], modify: ['Shoulders tire before the legs: rest the dumbbell on the thighs.'], regressions: ['Bodyweight wall squat.'], progressions: ['Heavier dumbbell.', 'Longer hold.'] },
  act: { quads_r: [0.1, 0.8], quads_l: [0.1, 0.8], glute_max_r: [0.08, 0.4], glute_max_l: [0.08, 0.4], glute_med_r: [0.15, 0.45], glute_med_l: [0.15, 0.45], hamstrings_r: [0.05, 0.2], hamstrings_l: [0.05, 0.2], adductors_r: [0.05, 0.15], adductors_l: [0.05, 0.15], calves_r: [0.08, 0.15], calves_l: [0.08, 0.15], core: [0.15, 0.3], biceps_r: [0.25, 0.3], biceps_l: [0.25, 0.3], ant_deltoid_r: [0.2, 0.25], ant_deltoid_l: [0.2, 0.25] },
  props: [{ id: 'wall', kind: 'wall', center: [-30, 0, 0], size: [10, 180, 160] }],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 1.0, to: 3.0, label: 'Slide down the wall' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], plantedContacts: ['leg_r', 'leg_l'] },
});

const THIGH = V.len(rig.byId.knee_r.offset);
const STANCE = 18.5, FOOT_X = r1(THIGH + 1);
const OFF = B.GOBLET_OFFSET;
const armsFn = (p, f) => B.gobletArms(p, { at: [25, 6, 5.4], elbow: [14, -16, 17], tilt: 0.45 });
const ph = m.timeline.phases.map((p) => p.end);
const { ex, report: r, poses, contacts } = F.author({
  stance: STANCE, toe: 10, footX: FOOT_X, rootX: 0, kneeTop: 32, kneeBottom: 90, pitchTop: 0, pitchBottom: 0, backBottom: 0, kneeOut: 1.5,
  spine: { l5: 0, t12: 0, t6: 0 }, arms: 'none', armsFn, lead: 1.0, settle: 0.25,
  depths: { stand: 0, s33: 0.33, s66: 0.66, bottom: 1, up50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: ph[0], pose: 'stand' }, { t: r1(ph[0] + 0.7), pose: 's33' }, { t: r1(ph[0] + 1.35), pose: 's66' }, { t: ph[1], pose: 'bottom' },
    { t: r1(ph[1] + 1.6), pose: 'bottomSettle' }, { t: r1(ph[1] + 3.2), pose: 'bottom' }, { t: r1(ph[1] + 4.0), pose: 'bottomSettle' }, { t: ph[2], pose: 'bottom' }, { t: r1(ph[2] + 0.75), pose: 'up50' }, { t: ph[3], pose: 'stand' }, { t: ph[4], pose: 'stand' }],
}, m);
for (const k in poses) delete poses[k].__armCost;
const wall = ex.props.find((p) => p.id === 'wall'); wall.center = [r1(-8.6 - wall.size[0] / 2), 0, 0];
const band = GA.bandLoop({ where: 'knees', id: 'miniband' });
ex.props = [wall, B.heldProp('r', 'goblet', OFF), band];
const db = B.dbLoop(ex, [{ side: 'r', grip: 'goblet', offset: OFF }], ['chest', 'pecs', 'abdomen', 'ribcage', 'thigh', 'quad', 'head', 'jaw']);
const Bp = G.bandProbe(band); const H = require('./families/hips');
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => Bp.probe(W) });
if (db.dbFloor < 0 || db.dbClear < -0.5) { console.error(`FAIL: dumbbell through the body or floor ${JSON.stringify(db)}`); process.exitCode = 1; }
if (Bp.clear < 0) { console.error('FAIL: legs overlap inside the band'); process.exitCode = 1; }
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(r.Wt, 'r'))}° (leaning on the wall)`); set('Knee flexion', 'peak', `≈${r.knee[1]}° held for 5 s`);
set('Hip flexion', 'setup', `≈${Math.round(r.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(r.hipBottom)}° (joint channel)`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° (upright on the wall)`);
set('Band', 'setup', `Above both knees (${Math.round(Bp.gap[0])} cm apart)`); set('Band', 'peak', `${Math.round(Bp.gap[1])} cm apart in the hold, knees pressed out`);
set('Dumbbell', 'setup', 'Upright at the sternum, hands cupping the top plate'); set('Dumbbell', 'peak', `Unchanged; clear of the chest and thighs (at least ${db.dbClear} cm on the rig shapes)`);
set('Tempo', 'setup', 'On the wall 1 s'); set('Tempo', 'peak', '2 s down, 5 s hold, 1.5 s up');
delete r.Wb; delete r.Wt;
console.log(`Dumbbell Banded Wall Sit: wrote ${K.finish(ex, rep, { measure: 'kneeFlexion' })}\n  ${JSON.stringify(r)}\n  ${JSON.stringify(db)} band ${G.fmt(Bp.gap)} clear ${Bp.clear.toFixed(1)}`);
