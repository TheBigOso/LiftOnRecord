// L Sit Pull-up: overhand
// (pronated) grip a little wider than the shoulders on a free-standing pull-up bar (the underhand version is
// author-l-sit-chin-up.js, copied here with the grip changed). Raise the straight legs to horizontal (hips at about 90 degrees,
// toes pointed) and hold that L shape through the whole rep: pull until the chin clears the bar, lower to straight arms,
// keep the legs up. Bilateral. Hands planted (b6-15 hang via families/b7-22 hangSet; chin-up keys with the legs held in
// the L).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'l-sit-pull-up';
const meta = F.meta({
  id: ID, name: 'L Sit Pull-up', url: '',
  aliases: ['L-sit pull-up', 'L pull-up', 'Pull-up with legs raised'], bodyPart: 'Back (lats) and abdominals', secondary: ['Abdominals and hip flexors', 'Arms (biceps, forearms)', 'Mid-back'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (shoulder extension, elbow flexion, isometric hip flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: [...F.both('lats', 'hip_flexors'), 'core'], synergist: F.both('biceps', 'rhomboids_midtrap', 'post_deltoid', 'pec', 'forearm_flexors', 'quads'), stabilizer: F.both('obliques', 'triceps', 'infraspinatus', 'serratus'), lengthened: F.both('hamstrings') },
  notes: Object.assign({}, PULL.notes, F.notes2({ hip_flexors: 'Hold the straight legs at horizontal (clinical opinion).', core: 'Holds the pelvis and keeps the L from sagging (Youdas 2010).', quads: 'Keep the knees straight (clinical opinion).', hamstrings: 'Lengthened by the straight-leg L (clinical opinion).' })),
  breathing: { pattern: 'Brace, breathe out as you pull up, breathe in on the way down; do not hold the breath for the whole set.', cadence: 'About 1 s up, 2 s down' },
  rx: { sets: '3-5', reps: '3-8', tempo: '1-1-2-0', rest: '2 min', load: 'Bodyweight', progression: 'More reps, then a higher L' },
  phases: [
    { id: 'hang', label: 'L hang', end: 0.8, cue: 'Hang with the legs raised straight to horizontal, toes pointed.', w: 0.35 },
    { id: 'set', label: 'Set the shoulders', end: 1.1, cue: 'Pull the shoulder blades down, keep the legs up.', w: 0.5 },
    { id: 'pull', label: 'Pull', end: 2.2, breath: 'exhale', cue: 'Pull until the chin clears the bar without dropping the legs.', w: 1 },
    { id: 'top', label: 'Top', end: 2.6, breath: 'hold', cue: 'Chin over the bar, legs still at horizontal.', w: 1 },
    { id: 'lower', label: 'Lower', end: 4.6, breath: 'inhale', cue: 'Lower to straight arms, legs still up.', w: 0.6 },
    { id: 'reset', label: 'L hang', end: 5.2, cue: 'Hold the L at the bottom.', w: 0.35 },
  ],
  mistakes: [['Legs drooping as you pull', 'Keep the thighs level; bend the knees (tuck) if you cannot.'], ['Bent knees', 'Lock the knees and point the toes.'], ['Kipping with the legs', 'The legs stay still: only the arms move the body.'], ['Half reps', 'Straight arms at the bottom, chin over the bar at the top.']],
  kin: [['Elbow flexion', 'About 10 degrees in the hang to 140 degrees at the top (Youdas 2010)', ['youdas2010']], ['Grip', 'Overhand, a little wider than the shoulders (clinical opinion)', []], ['Hip flexion', 'Held at about 90 degrees, legs straight (clinical opinion)', []], ['Chin height', 'Chin clears the bar (clinical opinion)', []], ['Shoulder blades', 'Depressed and retracted at the top (clinical opinion)', []], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(['Low-back or hip flexor pain: tuck the knees (clinical opinion).']), { modify: ['Tuck pull-up (knees bent to the chest).'], regressions: ['Pull-up plus a separate hanging leg raise.', 'L-sit chin-up (underhand).'], progressions: ['Weighted L-sit pull-up.'] }),
  act: Object.assign({}, PULL.act, F.act2({ hip_flexors: [0.55, 0.7], core: [0.5, 0.7], quads: [0.3, 0.35], biceps: [0.1, 0.6] })),
  cite: ['youdas2010'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 1.1, to: 2.2, label: 'Body rises' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = +(process.env.GZ || 26);
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(8), pole: { r: [0.35, -0.25, 1], l: [0.35, -0.25, -1] }, plane: [30, 10] });
const K = B.pullKeys({ topFlex: 136, topPitch: 4, hangFlex: 10 });
const LL = B.legs(90, 3, -35);
for (const [n, k] of Object.entries(K)) { k.legs = LL; k.pitch = (k.pitch || 0) - 3; k.spine = [2, k.spine[1], k.spine[2]]; k.clear = { dir: [-0.5, 0], min: 5 }; }
F.pullRun(ID, meta, Hh, K, PULL.seq, {
  gripText: `Overhand, grip points ${2 * GZ} cm apart`,
  kin: ({ set, Wh }) => { set('Hip flexion', 'setup', `${LL.hip}° (feet ${Math.round(Wh.ankle_r.p[1] - Wh.hip_r.p[1])} cm from hip height)`); set('Hip flexion', 'peak', `${LL.hip}° held through the rep`); set('Tempo', 'setup', 'L hang 0.8 s, set 0.3 s'); set('Tempo', 'peak', '1.1 s up, 0.4 s hold, 2 s down'); },
});
