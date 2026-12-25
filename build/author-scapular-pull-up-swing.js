// Scapular Pull-up Swing: a
// straight-arm swing drill on a free-standing pull-up bar, overhand grip a little wider than the shoulders. From a dead
// hang, press the bar down with straight arms (shoulder blades depressed) into a hollow body as the legs swing forward,
// then let the shoulders rise a little and open into an arch as the legs swing back (chest through in front of the bar).
// The arms stay straight; the swing is driven by the shoulder blades and the hollow-arch of the trunk. Bilateral. Hands
// planted (b6-15 hang via families/b7-22 hangSet): every key solved for the root height that keeps the elbows nearly
// straight, with the body shifted forward or back and pitched as a pendulum about the hands.
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'scapular-pull-up-swing';
const meta = F.meta({
  id: ID, name: 'Scapular Pull-up Swing', url: '',
  aliases: ['Kip swing', 'Hollow-arch swing', 'Straight-arm scapular swing'], bodyPart: 'Back (lats, lower trapezius) and abdominals', secondary: ['Abdominals and hip flexors', 'Shoulders', 'Forearms (grip)'],
  equipment: ['Pull-up bar'], difficulty: 'Intermediate', mechanics: 'Compound (scapular depression, straight-arm shoulder extension, trunk hollow and arch)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: [...F.both('lats', 'rhomboids_midtrap'), 'core'], synergist: F.both('serratus', 'pec', 'hip_flexors', 'post_deltoid', 'spinal_extensors', 'glute_max'), stabilizer: F.both('forearm_flexors', 'triceps', 'obliques', 'infraspinatus'), lengthened: [] },
  notes: F.notes2({ lats: 'Press the bar down with straight arms into the hollow (clinical opinion).', rhomboids_midtrap: 'Lower and middle trapezius pull the shoulder blades down and back (Ekstrom 2003).', core: 'Holds the hollow body (clinical opinion).', serratus: 'Controls the shoulder blades as they rise into the arch (clinical opinion).', pec: 'Helps press the bar down (clinical opinion).', hip_flexors: 'Bring the legs forward into the hollow (clinical opinion).', post_deltoid: 'Helps the straight-arm press (clinical opinion).', spinal_extensors: 'Open the arch (clinical opinion).', glute_max: 'Extend the hips into the arch (clinical opinion).', forearm_flexors: 'Hold the bar through the swing (clinical opinion).', triceps: 'Keep the elbows straight (clinical opinion).', obliques: 'Keep the swing straight (clinical opinion).', infraspinatus: 'Centres the shoulder (clinical opinion).' }),
  breathing: { pattern: 'Breathe out into the hollow, breathe in as you open into the arch.', cadence: 'About 1 s per swing direction' },
  rx: { sets: '3-4', reps: '6-10 swings', tempo: 'Rhythmic', rest: '60-90 s', load: 'Bodyweight', progression: 'Bigger swing, then kipping pull-ups' },
  phases: [
    { id: 'hang', label: 'Dead hang', end: 0.7, cue: 'Hang still, overhand grip a little wider than the shoulders.', w: 0.2 },
    { id: 'hollow1', label: 'Hollow', end: 1.7, breath: 'exhale', cue: 'Press the bar down with straight arms, ribs down, legs swing forward.', w: 1 },
    { id: 'arch1', label: 'Arch', end: 2.8, breath: 'inhale', cue: 'Let the shoulders rise a little, chest through, legs swing back.', w: 0.6 },
    { id: 'hollow2', label: 'Hollow', end: 3.9, breath: 'exhale', cue: 'Press down into the hollow again.', w: 1 },
    { id: 'arch2', label: 'Arch', end: 5.0, breath: 'inhale', cue: 'Open into the arch.', w: 0.6 },
    { id: 'settle', label: 'Settle', end: 6.0, cue: 'Let the swing die down to a still hang.', w: 0.2 },
  ],
  mistakes: [['Bending the elbows', 'Arms stay straight: the push comes from the shoulder blades.'], ['Swinging from the hips only', 'Move between a real hollow and arch through the whole trunk.'], ['Shrugging hard into the ears in the arch', 'Let the shoulders rise only a little.'], ['Letting go of tension at the back', 'Keep the grip and core tight through the swing.']],
  kin: [['Elbow flexion', 'Arms straight throughout (clinical opinion)', []], ['Shoulder blades', 'Depressed in the hollow, slightly elevated in the arch (clinical opinion)', ['ekstrom2003']], ['Body swing', 'Pendulum swing of the whole body about the hands (clinical opinion)', []], ['Hip flexion', 'Hips flexed in the hollow, extended in the arch (clinical opinion)', []], ['Tempo', 'About 1 s per direction (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(['Keep the swing small until the grip is secure.']), { modify: ['Smaller swing.'], regressions: ['Scapula pull-up.', 'Hollow body hold on the floor.'], progressions: ['Kipping pull-up.'] }),
  act: F.act2({ lats: [0.15, 0.6], rhomboids_midtrap: [0.15, 0.55], core: [0.2, 0.6], serratus: [0.15, 0.35], pec: [0.05, 0.3], hip_flexors: [0.1, 0.45], post_deltoid: [0.1, 0.3], spinal_extensors: [0.2, 0.15], glute_max: [0.2, 0.1], forearm_flexors: [0.5, 0.7], triceps: [0.15, 0.25], obliques: [0.1, 0.3], infraspinatus: [0.15, 0.25] }),
  cite: ['ekstrom2003'],
  guides: [{ id: 'swing', kind: 'path', joint: 'ankle_r', from: 0.7, to: 2.8, label: 'Leg swing' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 26;
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(6), pole: { r: [0.35, -0.25, 1], l: [0.35, -0.25, -1] }, plane: [20, 45] });
const K = {
  hang: { flex: 8, sc: { protract: 4, elevate: 26 }, pitch: 0, spine: [0, 0, 0], neck: [0, 0], legs: B.legs(4, 16, -28), x: -3 },
  hollowM: { flex: 9, sc: { protract: 6, elevate: 6 }, pitch: 8, spine: [4, 3, 2], neck: [4, 3], legs: B.legs(16, 8, -35), x: 6 },
  hollow: { flex: 10, sc: { protract: 8, elevate: -4 }, pitch: 16, spine: [7, 6, 4], neck: [6, 5], legs: B.legs(28, 4, -38), x: 14 },
  archM: { flex: 9, sc: { protract: 0, elevate: 14 }, pitch: -7, spine: [-3, -4, -4], neck: [-3, -3], legs: B.legs(-6, 18, -30), x: -9 },
  arch: { flex: 8, sc: { protract: -4, elevate: 20 }, pitch: -14, spine: [-6, -8, -8], neck: [-6, -6], legs: B.legs(-14, 28, -32), x: -16 },
};
const seq = [['hang', 0], ['hang', 0.7], ['hollowM', 1.1], ['hollow', 1.55], ['hollow', 1.7], ['hollowM', 2.0], ['hang', 2.15], ['archM', 2.4], ['arch', 2.7], ['arch', 2.8], ['archM', 3.1], ['hollowM', 3.45], ['hollow', 3.8], ['hollow', 3.9], ['hollowM', 4.2], ['archM', 4.6], ['arch', 4.9], ['arch', 5.0], ['archM', 5.35], ['hang', 5.7], ['hang', 6.0]];
F.pullRun(ID, meta, Hh, K, seq, {
  chinOf: () => 0,
  kin: ({ set, poses, rep }) => {
    const Wf = L.fk(poses.hollow, Hh.contacts), Wb = L.fk(poses.arch, Hh.contacts);
    set('Elbow flexion', 'setup', `${F.deg(B.elbowOf(L.fk(poses.hang, Hh.contacts)))} in the hang`); set('Elbow flexion', 'peak', `${F.deg(B.elbowOf(Wf))} in the hollow, ${F.deg(B.elbowOf(Wb))} in the arch (straight)`);
    set('Shoulder blades', 'setup', `Elevated (${K.hang.sc.elevate}) in the dead hang`); set('Shoulder blades', 'peak', `Depressed (elevate ${K.hollow.sc.elevate}) in the hollow, ${K.arch.sc.elevate} in the arch`);
    set('Body swing', 'setup', 'Still under the hands'); set('Body swing', 'peak', `Ankles ${Math.round(Wf.ankle_r.p[0])} cm in front of the bar in the hollow, ${Math.round(-Wb.ankle_r.p[0])} cm behind it in the arch`);
    set('Hip flexion', 'setup', `${K.hang.legs.hip}°`); set('Hip flexion', 'peak', `${K.hollow.legs.hip}° in the hollow, ${K.arch.legs.hip}° in the arch`);
    set('Tempo', 'setup', 'Hang 0.7 s'); set('Tempo', 'peak', 'About 1 s per direction, two full swings');
  },
});
