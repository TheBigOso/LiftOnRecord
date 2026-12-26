// Side Step Squat: standing
// with the feet together, hands on the hips. Step the right foot out to the side into a stance a little wider than the
// shoulders, sit back and down into a squat (thighs near parallel, chest up), stand up, and step the right foot back in.
// The left foot stays planted the whole loop; the right foot is planted from landing to lift-off. Built on the lunge
// family (build/families/lunge.js: feet placed by IK, swinging foot by channels). Authored stepping right (the player
// mirrors for the left).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F7 = require('./families/b7-21');
const { makeFamily } = require('./families/lunge');

const ID = 'side-step-squat';
const meta = G.meta({
  id: ID, name: 'Side Step Squat', url: '',
  aliases: ['Step-out squat', 'Lateral step squat', 'Side step to squat'], bodyPart: 'Thighs (quadriceps and glutes)', secondary: ['Hip abductors', 'Adductors'], equipment: ['Bodyweight'],
  mechanics: 'Compound (knee and hip extension, hip abduction)', plane: 'Frontal', side: 'right', cam: 'front',
  camPresets: { front: { yaw: 70, pitch: 12, label: 'Front' } },
  muscles: { target: [...G.both('quads', 'glute_max')], synergist: [...G.both('adductors', 'glute_med')], stabilizer: ['core', ...G.both('hamstrings', 'calves', 'spinal_extensors')], lengthened: [] },
  notes: { quads_r: 'Straighten the knees out of the squat (Escamilla 1998).', quads_l: 'Straighten the knees out of the squat (Escamilla 1998).', glute_max_r: 'Extends the hips to stand (Neto 2020).', glute_max_l: 'Extends the hips to stand (Neto 2020).', adductors_r: 'Help extend the hips in the wide stance (clinical opinion).', adductors_l: 'Help extend the hips in the wide stance (clinical opinion).', glute_med_r: 'Push the leg out for the side step and keep the knees in line (Boren 2011).', glute_med_l: 'Hold the pelvis level on one leg during the step (Boren 2011).', core: 'Braces the trunk (clinical opinion).', hamstrings_r: 'Help extend the hip (clinical opinion).', hamstrings_l: 'Help extend the hip (clinical opinion).', calves_r: 'Balance (clinical opinion).', calves_l: 'Balance (clinical opinion).', spinal_extensors_r: 'Keep the back flat (clinical opinion).', spinal_extensors_l: 'Keep the back flat (clinical opinion).' },
  sources: ['neto2020', 'boren2011'],
  breathing: { pattern: 'Breathe in as you step out and squat, breathe out as you stand and step in.', cadence: 'About 1.3 s down, 1 s up' },
  rx: { reps: '8-12 per side', tempo: '2-0-1-0', load: 'Bodyweight; a goblet-held dumbbell or a band above the knees makes it harder', progression: 'Deeper squat, then add a load' },
  phases: [
    { id: 'setup', label: 'Feet together', end: 0.6, cue: 'Stand tall with the feet together, hands on the hips.', w: 0.05 },
    { id: 'step', label: 'Step out', end: 1.5, cue: 'Step the right foot out to the side, a little wider than the shoulders, toes forward.', w: 0.3 },
    { id: 'down', label: 'Squat', end: 2.8, breath: 'inhale', cue: 'Breathe in, sit the hips back and down, knees out over the toes, chest up.', w: 0.9 },
    { id: 'bottom', label: 'Bottom', end: 3.1, breath: 'hold', cue: 'Thighs near parallel, heels down.', w: 1 },
    { id: 'up', label: 'Stand', end: 4.1, breath: 'exhale', cue: 'Breathe out and drive through the whole foot to stand.', w: 1 },
    { id: 'stepIn', label: 'Step in', end: 5.0, cue: 'Step the right foot back in beside the left.', w: 0.3 },
    { id: 'reset', label: 'Feet together', end: 5.6, cue: 'Stand tall; repeat to the same side or alternate.', w: 0.05 },
  ],
  mistakes: [['Knees caving in', 'Push the knees out over the toes.'], ['Heels lifting', 'Sit back; keep the whole foot down.'], ['Rounding the back', 'Chest up, back flat.'], ['Stepping too narrow', 'Land a little wider than the shoulders.']],
  kin: [['Stance width', 'About 1.2-1.5 times shoulder width after the step (clinical opinion)', []], ['Knee flexion', 'About 80-100 degrees at the bottom (Escamilla 1998)', ['escamilla1998']], ['Trunk inclination', 'About 25-40 degrees forward at the bottom (clinical opinion)', []], ['Tempo', 'About 0.9 s step, 1.3 s down, 1 s up, 0.9 s step in (clinical opinion)', []]],
  safety: { cautions: ['Clear floor space to the side; non-slip footwear.', 'Knee pain: squat shallower (clinical opinion).'], modify: ['Shallower squat.'], regressions: ['Squat to a chair after the step.'], progressions: ['Goblet dumbbell.', 'Band above the knees.'] },
  act: { quads_r: [0.05, 0.65], quads_l: [0.05, 0.65], glute_max_r: [0.05, 0.6], glute_max_l: [0.05, 0.6], adductors_r: [0.05, 0.35], adductors_l: [0.05, 0.35], glute_med_r: [0.1, 0.35], glute_med_l: [0.1, 0.35], core: [0.1, 0.25], hamstrings_r: [0.05, 0.25], hamstrings_l: [0.05, 0.25], calves_r: [0.1, 0.2], calves_l: [0.1, 0.2], spinal_extensors_r: [0.1, 0.3], spinal_extensors_l: [0.1, 0.3] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.6, to: 1.5, label: 'Right foot steps out' }],
  checks: { stillJoints: ['ankle_l', 'toe_l'], plantedContacts: ['leg_l', 'leg_r'] },
});

const F = makeFamily({ toe: 10, half: 9 });
const ZW = 44, ZM = r1((ZW - 9) / 2), KNEE_B = +(process.env.KB || 92);
const arms = (p) => F.handsOnHips(p);
const P = (s) => F.pose(Object.assign(clone(s), { arms }));
const feet = (rf) => ({ r: rf, l: { c: 'flat', x: 0 } });
const one = (rf, z, knee = 6, x = 0) => F.rootY({ root: [x, 88, z], pitch: 0, spine: { l5: 0, t12: 0, t6: 0 }, feet: feet(rf) }, knee, 'l');
const wide = (k) => F.rootY({ root: [r1(-15 * k), 80, ZM], pitch: r1(-30 * k), spine: { l5: r1(-2 * k), t12: 0, t6: r1(2 * k) }, feet: feet({ c: 'flat', x: 0, z: ZW }) }, 8 + (KNEE_B - 8) * k, 'r');
const poses = {
  stand: P(F.stand(feet({ c: 'flat', x: 0 }), { knee: 4 })),
  shift: P(one({ c: 'flat', x: 0, z: 9, lift: 4, w: 0 }, -2.5)),
  air: P(one({ c: 'flat', x: 0, z: 26, lift: 7, w: 0 }, 4, 8)),
  reachOut: P(one({ c: 'flat', x: 0, z: ZW - 3, lift: 2, w: 0 }, 10, 10)),
  land: P(wide(0)), d33: P(wide(0.33)), d66: P(wide(0.66)), bottom: P(wide(1)), settle: P(wide(1.01)), r50: P(wide(0.5)),
  unload: P(one({ c: 'flat', x: 0, z: ZW - 2, lift: 2, w: 0 }, 10, 10)),
  airIn: P(one({ c: 'flat', x: 0, z: 26, lift: 7, w: 0 }, 4, 8)),
  preLand: P(one({ c: 'flat', x: 0, z: 9, lift: 1, w: 0 }, -1, 6)),
};
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 0.85, pose: 'shift' }, { t: 1.1, pose: 'air' }, { t: 1.35, pose: 'reachOut' }, { t: 1.5, pose: 'land' },
  { t: 1.95, pose: 'd33' }, { t: 2.4, pose: 'd66' }, { t: 2.8, pose: 'bottom' }, { t: 2.95, pose: 'settle' }, { t: 3.1, pose: 'bottom' }, { t: 3.6, pose: 'r50' }, { t: 4.1, pose: 'land' },
  { t: 4.3, pose: 'unload' }, { t: 4.6, pose: 'airIn' }, { t: 4.85, pose: 'preLand' }, { t: 5.0, pose: 'stand' }, { t: 5.6, pose: 'stand' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
const rep = F.report(ex);
const fk = F.fk, Wb = fk(poses.bottom), Wl = fk(poses.land);
const set = H.setKin(ex);
const shW = 2 * (L.rig.byId.shoulder_r.offset[2] + L.rig.byId.sc_r.offset[2]);
set('Stance width', 'setup', 'Feet together'); set('Stance width', 'peak', `${Math.round(ZW + 9)} cm between ankle centres (≈${(((ZW + 9)) / shW).toFixed(1)}x shoulder width)`);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wl, 'r'))}° after the step`); set('Knee flexion', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}° right, ${Math.round(F.kneeOf(Wb, 'l'))}° left`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Wl))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '0.9 s step out, 1.3 s down, 0.3 s pause, 1.0 s up, 0.9 s step in');
ex.checks.measure = { name: 'kneeFlexion', min: KNEE_B - 8, max: KNEE_B + 12 };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} kneeL ${r1(F.kneeOf(Wb, 'l'))}`);
F7.report(ID, rep, []);
