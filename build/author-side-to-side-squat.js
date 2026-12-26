// Side to Side Squat: a wide
// stance (ankle centres 52 cm apart), toes out 15 degrees, hands clasped in front of the chest. Squat down, then shift the
// hips low from side to side: over the right foot (right knee about 95 degrees, left leg long), back through the middle,
// over the left foot, back to the middle, and stand. Both feet stay flat and planted; the pelvis stays level and travels
// sideways. Bilateral (both sides in each rep). Built on build/families/b7-33.js tipFeet (feet flat).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/b7-33');
const HP = require('./families/hips');

const m = H.meta({
  id: 'side-to-side-squat', name: 'Side to Side Squat', url: '',
  aliases: ['Lateral shift squat', 'Side-to-side squat shift', 'Low lateral weight shift'],
  bodyPart: 'Thighs (quadriceps, adductors)', secondary: ['Hips (glutes)', 'Core'], equipment: ['Body weight'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Frontal', laterality: 'Bilateral, alternating sides', side: 'bilateral',
  muscles: { target: ['quads*', 'glute_max*', 'adductors*'], synergist: ['glute_med*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'spinal_extensors*'] },
  notes: { quads: 'The knee of the side you shift over bends deeply and takes most of the load, as in a lateral lunge (Riemann 2013).', adductors: 'Lengthen on the straight leg and pull the hips back to the middle.',
    glute_max: 'Extends the bent-side hip as you shift back.', glute_med: 'Controls the sideways travel of the pelvis.' },
  breathing: ['Inhale as you squat and shift, exhale as you come back through the middle.', 'About 0.8 s per shift, short pause on each side'],
  rx: ['2-3', '6-10 per side', 'Controlled, stay low', '2-3 times a week', 'Hold a dumbbell at the chest (goblet), or go lower on each side'],
  phases: [['setup', 'Wide stance, hands at the chest', 0, 0.6, 'natural', 0.12, 'Feet wide, toes slightly out, hands clasped at the chest.'],
    ['lower', 'Squat down', 0.6, 1.3, 'inhale', 0.5, 'Sit down into a wide squat.'],
    ['right', 'Shift right', 1.3, 3.1, 'natural', 0.85, 'Stay low and shift the hips over the right foot, left leg long; come back to the middle.'],
    ['left', 'Shift left', 3.1, 4.9, 'natural', 0.85, 'Shift over the left foot, right leg long; come back to the middle.'],
    ['rise', 'Stand up', 4.9, 5.6, 'exhale', 0.5, 'Stand up tall.'],
    ['reset', 'Reset', 5.6, 6.0, 'natural', 0.12, 'Reset.']],
  mistakes: [['Popping up between sides', 'Stay at the same low height as you pass the middle.'], ['Bent knee caving inward', 'Keep the bent knee over the foot.'],
    ['Heels lifting', 'Keep both feet flat.'], ['Trunk leaning sideways', 'Move the hips, keep the chest tall and level.']],
  kin: [['Stance width', 'About twice shoulder width (common coaching)', []], ['Knee flexion', 'About 90 degrees on the loaded side, as in a lateral lunge (Riemann 2013)', ['riemann2013']],
    ['Lateral shift', 'Hips travel over each foot (common coaching)', []], ['Trunk inclination', 'Upright to slightly forward (common coaching)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['riemann2013', 'escamilla2008'],
  safety: { modify: ['Knee or hip pain: shift less far and stay higher.'], regressions: ['Wide squat without the shift.', 'Side lunge to a box.'], progressions: ['Goblet hold.', 'Cossack squat.'] },
  camera: 'front', cameraOver: { front: { yaw: 80, pitch: 10, label: 'Front' } },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 1.3, to: 4.9, label: 'Hips side to side' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});
const T = H.tipFeet({ toe: 15, half: 26, pole: 22 });
const ZS = +(process.env.ZS ?? 14), KS = +(process.env.KS ?? 95);
const mid = (knee) => T.rootY({ root: [-11, 80, 0], pitch: -26, spine: { l5: -2, t12: -1, t6: 0 }, heel: 0 }, knee);
const side = (s, knee, f = 1) => T.rootY({ root: [-14, 80, r1((s === 'r' ? 1 : -1) * ZS * f)], pitch: -28, spine: { l5: -2, t12: -1, t6: 0 }, heel: 0 }, knee, s);
const P = (s) => T.pose(Object.assign(clone(s), { arms: (p) => H.claspArms(p) }));
const stand = T.rootY({ root: [0, 90, 0], pitch: 0, spine: { l5: 0, t12: 0, t6: 0 }, heel: 0 }, 4);
const poses = { stand: P(stand), low: P(mid(72)), r50: P(side('r', 84, 0.5)), right: P(side('r', KS)), rightS: P(side('r', KS + 1.5, 1.04)), l50: P(side('l', 84, 0.5)), left: P(side('l', KS)), leftS: P(side('l', KS + 1.5, 1.04)), half: P(mid(40)) };
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 1.0, pose: 'half' }, { t: 1.3, pose: 'low' }, { t: 1.7, pose: 'r50' }, { t: 2.1, pose: 'right' }, { t: 2.4, pose: 'rightS' }, { t: 2.7, pose: 'r50' }, { t: 3.1, pose: 'low' },
  { t: 3.5, pose: 'l50' }, { t: 3.9, pose: 'left' }, { t: 4.2, pose: 'leftS' }, { t: 4.5, pose: 'l50' }, { t: 4.9, pose: 'low' }, { t: 5.25, pose: 'half' }, { t: 5.6, pose: 'stand' }, { t: 6.0, pose: 'stand' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: T.contacts, poses, keyframes, props: [] });
const Ws = L.fk(poses.stand, T.contacts), Wr = L.fk(poses.right, T.contacts), Wl0 = L.fk(poses.low, T.contacts);
H.kin(ex, {
  'Stance width': ['52 cm between ankle centres, toes out 15°', 'Unchanged (feet planted)'],
  'Knee flexion': [H.deg(HP.kneeOf(Ws, 'r')), `Right ${H.deg(HP.kneeOf(Wr, 'r'))} and left ${H.deg(HP.kneeOf(Wr, 'l'))} over the right foot; ${H.deg(HP.kneeOf(Wl0, 'r'))} both in the middle`],
  'Lateral shift': ['Centred', `Pelvis ${r1(Math.abs(Wr.pelvis.p[2] - Wl0.pelvis.p[2]))} cm to each side, ${r1(Wr.pelvis.p[1])} cm high`],
  'Trunk inclination': [H.deg(H.measureOf('trunkFlexion', Ws)), `${H.deg(H.measureOf('trunkFlexion', Wr))} forward`],
  Tempo: ['Stand 0.6 s', '0.7 s down, 0.8 s to each side with a 0.3 s pause, 0.7 s up'],
});
H.finish(ex, m, { pad: 5 });
