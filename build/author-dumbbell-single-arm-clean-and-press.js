// Dumbbell Single Arm Clean and Press:
// standing with one dumbbell in the right hand at the side (neutral
// grip), the left arm relaxed. Hinge to the hang (dumbbell just above the knee), extend the hips, knees and ankles
// explosively (heels up), pull the elbow up and out, turn it under and catch the dumbbell on the right shoulder in a
// quarter squat; stand tall, press it overhead to a straight arm, lower it to the shoulder and then back to the side.
// Feet planted (flat contacts) except during the rise onto the balls. Authored with the right arm.
// Clean and press keys shared with the bilateral clean and press (build/families/b4-power.js), one arm only.
const L = require('./lib');
const { V } = L;
const P = require('./families/b4-power');
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
require('./families/b7-16');
const ID = 'dumbbell-single-arm-clean-and-press';
const meta = G.meta({
  id: ID, name: 'Dumbbell Single Arm Clean and Press', url: '', refTitle: 'Dumbbell Single Arm Clean and Press',
  aliases: ['One-arm dumbbell clean and press', 'Single dumbbell clean to press', 'DB one-arm clean and press'], bodyPart: 'Weightlifting', secondary: ['Shoulders', 'Hips', 'Thighs'], equipment: ['Dumbbell'],
  mechanics: 'Compound (power)', plane: 'Sagittal', side: 'right', cam: 'threeQuarter', difficulty: 'Intermediate',
  muscles: { target: ['glute_max_r', 'glute_max_l', 'ant_deltoid_r', 'quads_r', 'quads_l'], synergist: ['hamstrings_r', 'hamstrings_l', 'upper_traps_r', 'triceps_r', 'lat_deltoid_r', 'calves_r', 'calves_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'serratus_r'], lengthened: [] },
  notes: { glute_max_r: 'Explosive hip extension in the pull (clinical opinion).', glute_max_l: 'Explosive hip extension in the pull (clinical opinion).', ant_deltoid_r: 'Presses the dumbbell overhead (clinical opinion).', quads_r: 'Extend the knees in the pull and stand up from the catch (clinical opinion).', quads_l: 'Extend the knees in the pull and stand up from the catch (clinical opinion).', hamstrings_r: 'Load in the hang (clinical opinion).', hamstrings_l: 'Load in the hang (clinical opinion).', upper_traps_r: 'Shrug in the high pull (clinical opinion).', triceps_r: 'Lock out the press (clinical opinion).', lat_deltoid_r: 'Pull the elbow high (clinical opinion).', calves_r: 'Rise onto the balls in the pull (clinical opinion).', calves_l: 'Rise onto the balls in the pull (clinical opinion).', core: 'Brace under the off-centre load (clinical opinion).', obliques_r: 'Resist side bend with one dumbbell (clinical opinion).', obliques_l: 'Resist side bend with one dumbbell (clinical opinion).', spinal_extensors_r: 'Flat back in the hang (clinical opinion).', spinal_extensors_l: 'Flat back in the hang (clinical opinion).', serratus_r: 'Upward rotation at the lockout (clinical opinion).' },
  breathing: { pattern: 'Breathe in at the hang, out through the pull; breathe in at the shoulder, out as you press.', cadence: 'About 0.7 s hinge, 0.5 s pull and catch, 0.9 s press' },
  rx: { sets: '3-5', reps: '5-8 each arm', tempo: 'Explosive pull, controlled press', rest: '60-120 s', progression: 'Heavier dumbbell, then a push press' },
  phases: [
    { id: 'setup', label: 'Dumbbell at the side', end: 0.5, cue: 'Stand tall, dumbbell in the right hand at your side.', w: 0.1 },
    { id: 'hang', label: 'Hinge to the hang', end: 1.32, breath: 'inhale', cue: 'Push the hips back, dumbbell to just above the knee, back flat.', w: 0.35 },
    { id: 'clean', label: 'Clean', end: 2.85, breath: 'exhale', cue: 'Drive up through the hips, pull the elbow high, turn it under and catch the dumbbell on the shoulder.', w: 0.8 },
    { id: 'press', label: 'Press', end: 4.35, breath: 'exhale', cue: 'Brace and press the dumbbell overhead to a straight arm.', w: 1 },
    { id: 'lower', label: 'Lower', end: 7.4, breath: 'inhale', cue: 'Lower to the shoulder, then back to the side.', w: 0.1 },
  ],
  mistakes: [['Curling the dumbbell up', 'Drive it with the hips and legs; the arm only guides it.'], ['Leaning to the side', 'Brace and stand square under the one dumbbell.'], ['Pressing with a big back arch', 'Ribs down, glutes on.'], ['Catching with straight legs', 'Absorb it in a quarter squat.']],
  kin: [['Catch', 'Quarter squat with the dumbbell on the shoulder (standard coaching)', []], ['Press', 'Straight arm overhead, dumbbell over the shoulder (standard coaching)', []], ['Tempo', 'Explosive clean, controlled press (clinical opinion)', []]],
  safety: { cautions: ['Learn the hang clean with a light dumbbell first.', 'Shoulder pain overhead: stop at the clean.'], modify: ['Clean only, or press only.'], regressions: ['Dumbbell single-arm hang clean.', 'Single-arm shoulder press.'], progressions: ['Heavier dumbbell.', 'Single-arm push press or jerk.'] },
  act: { glute_max_r: [0.1, 0.7], glute_max_l: [0.1, 0.7], ant_deltoid_r: [0.1, 0.8], quads_r: [0.1, 0.6], quads_l: [0.1, 0.6], hamstrings_r: [0.1, 0.45], hamstrings_l: [0.1, 0.45], upper_traps_r: [0.1, 0.55], triceps_r: [0.05, 0.65], lat_deltoid_r: [0.1, 0.5], calves_r: [0.1, 0.4], calves_l: [0.1, 0.4], core: [0.2, 0.55], obliques_r: [0.15, 0.45], obliques_l: [0.15, 0.45], spinal_extensors_r: [0.2, 0.5], spinal_extensors_l: [0.2, 0.5], serratus_r: [0.1, 0.45] },
  props: [],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 1.32, to: 4.35, label: 'Clean and press path' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
const F = P.makeFamily({ toe: 8, half: 11 });
const Bd = P.cleanBodies(F), A = Object.assign({}, P.CLEAN_ARMS);
Bd.p50 = { feet: Bd.stand.feet, knee: 4, pitch: 1, sc: { protract: 2, elevate: 10 } };
Bd.top = { feet: Bd.stand.feet, knee: 4, pitch: 1, sc: { protract: 0, elevate: 20 } };
A.p50 = P.PRESS_MID; A.top = P.OVERHEAD;
const K = (name, t, n) => ({ name, t, cfg: Bd[name], arm: A[name], n });
const keys = [K('stand', 0), { same: 'stand', t: 0.5 }, K('h50', 0.85), K('hang', 1.2), { same: 'hang', t: 1.32 }, K('ext', 1.5, 2), K('pull', 1.63, 2), K('turn', 1.74, 1), K('catch', 1.85, 1),
  K('absorb', 2.02), K('rise', 2.45), K('rack', 2.85), { same: 'rack', t: 3.05 }, K('p50', 3.5, 1), K('top', 3.95, 1), { same: 'top', t: 4.35 }, { ref: 'p50', t: 4.95, n: 1 }, { ref: 'rack', t: 5.45, n: 1 },
  { same: 'rack', t: 5.65 }, K('low1', 6.05, 1), K('low2', 6.4, 1), { ref: 'stand', t: 6.8, n: 1 }, { same: 'stand', t: 7.4 }];
const { poses, keyframes, err } = P.chain(F, keys, { both: false });
// free left arm relaxed beside the body (fixed channels: it follows the trunk through the hinge and the catch)
for (const n in poses) { const sc = poses[n].ch.sc_r; poses[n].ch.sc_l = { protract: 2, elevate: Math.min(4, sc.elevate) }; poses[n].ch.shoulder_l = { plane: 30, elev: 10, axial: 0 }; poses[n].ch.elbow_l = { flex: 14 }; poses[n].ch.wrist_l = { pron: 70, flex: 0, dev: 0 }; }
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [P.B.heldProp('r')];
const held = [{ side: 'r', grip: 'handle' }];
const rep = P.B.sweep(ex, { held });
const jump = P.jumps(ex);
const W = (n) => L.fk(poses[n], F.contacts), set = H.setKin(ex);
const Wc = W('absorb'), Wr = W('rack'), Wt = W('top');
const elevOf = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), V.sub(Wx.pelvis.p, Wx.neck_c7.p));
set('Catch', 'setup', `Knees ≈${Math.round(P.kneeOf(Wc, 'r'))}°, trunk ≈${Math.round(P.trunkLean(Wc))}° forward`); set('Catch', 'peak', `Dumbbell on the right shoulder, elbow ≈${Math.round(P.B.elbowOf(Wc, 'r'))}°`);
set('Press', 'setup', `Upper arm ≈${Math.round(elevOf(Wr))}° from the trunk in the rack`); set('Press', 'peak', `≈${Math.round(elevOf(Wt))}° overhead, elbow ≈${Math.round(P.B.elbowOf(Wt, 'r'))}°`);
set('Tempo', 'setup', 'Clean: 0.7 s hinge, explosive 0.5 s pull and catch'); set('Tempo', 'peak', 'Press 0.9 s up, 0.4 s lockout, 1.1 s down to the shoulder, 1.15 s back to the side');
let kneeMax = 0; for (const n in poses) kneeMax = Math.max(kneeMax, P.kneeOf(W(n), 'r'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(kneeMax - 3), max: Math.ceil(kneeMax + 3) };
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)} jump ${JSON.stringify(jump)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
if (rep.dbFloor < 0 || rep.dbBody < -3) { console.error('FAIL: dumbbell through the floor or the body'); process.exitCode = 1; }
