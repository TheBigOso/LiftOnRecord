// Narrow Top Half Pull-up:
// overhand grip narrower than the shoulders (grip points 22 cm apart) on a free-standing pull-up bar. Partial-range
// pull-up worked in the top half only: from a hang with the elbows bent to about 90 degrees, pull until the chin clears
// the bar, hold briefly, lower only back to the elbows-at-90 position (never to a dead hang) and repeat. Bilateral. Hands
// planted on the bar (b6-15 hang via families/b7-22 hangSet and pullRun).
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'narrow-top-half-pull-up';
const meta = F.meta({
  id: ID, name: 'Narrow Top Half Pull-up', url: '',
  aliases: ['Top-half close-grip pull-up', 'Narrow partial pull-up', 'Top-range narrow pull-up'], bodyPart: 'Back (lats) and arms (biceps)', secondary: ['Arms (biceps, brachialis, forearms)', 'Mid-back', 'Core'],
  equipment: ['Pull-up bar'], difficulty: 'Intermediate', mechanics: 'Compound (shoulder extension, scapular depression, elbow flexion; top half of the range)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: PULL.muscles, notes: Object.assign({}, PULL.notes, { biceps_r: 'Works hard in the bent-arm top range (Youdas 2010).', biceps_l: 'Works hard in the bent-arm top range (Youdas 2010).' }),
  breathing: { pattern: 'Breathe out as you pull to the top, breathe in on the way down to 90 degrees.', cadence: 'About 1 s up, 1.5 s down' },
  rx: { sets: '3-4', reps: '6-12', tempo: '1-1-2-0', rest: '60-120 s', load: 'Bodyweight', progression: 'More reps, then the full-range pull-up' },
  phases: [
    { id: 'start', label: 'Bent-arm hang', end: 0.6, cue: 'Hang with the elbows bent to about 90 degrees, shoulders set down.', w: 0.6 },
    { id: 'pull', label: 'Pull', end: 1.5, breath: 'exhale', cue: 'Pull the elbows down to the ribs until the chin clears the bar.', w: 1 },
    { id: 'top', label: 'Top', end: 1.9, breath: 'hold', cue: 'Chin over the bar, hands close together.', w: 1 },
    { id: 'lower', label: 'Lower halfway', end: 3.3, breath: 'inhale', cue: 'Lower only until the elbows reach about 90 degrees.', w: 0.6 },
    { id: 'reset', label: 'Hold at 90', end: 3.7, cue: 'Stay tight: do not drop into a dead hang.', w: 0.6 },
  ],
  mistakes: [['Dropping to a dead hang', 'Stop each rep with the elbows at about 90 degrees.'], ['Kicking to finish', 'Legs still; pull with the arms and back.'], ['Chin short of the bar', 'Finish every rep with the chin over the bar.'], ['Shoulders rolling forward at the top', 'Chest up toward the bar.']],
  kin: [['Elbow flexion', 'About 90 degrees at the bottom of the partial range to 140 degrees at the top (clinical opinion)', ['youdas2010']], ['Grip', 'Overhand, narrower than the shoulders (clinical opinion)', []], ['Chin height', 'Chin clears the bar (clinical opinion)', []], ['Shoulder blades', 'Depressed and retracted throughout (clinical opinion)', []], ['Tempo', 'About 1 s up, 1.5 s down (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(['Narrow overhand grips can strain the wrists or elbows: widen slightly if they hurt.']), { modify: ['Band-assisted top-half pull-ups.'], regressions: ['Flexed-arm hang.', 'Pull-up negative.'], progressions: ['Full-range narrow pull-up.', 'Weighted top-half pull-up.'] }),
  act: Object.assign({}, PULL.act, F.act2({ lats: [0.5, 0.85], biceps: [0.45, 0.85], forearm_flexors: [0.55, 0.7] })),
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 0.6, to: 1.5, label: 'Top half of the pull' }],
  cite: ['youdas2010'],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 11;
const Hh = F.hangSet({ barH: 214, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(-4), pole: { r: [1, -0.3, 0.45], l: [1, -0.3, -0.45] }, plane: [50, 75, 30] });
const K = B.pullKeys({ topFlex: 140, topPitch: 6, hangFlex: 10 });
const seq = [['m2', 0], ['m2', 0.6], ['m3', 1.0], ['top', 1.5], ['top', 1.9], ['m3', 2.6], ['m2', 3.3], ['m2', 3.7]];
F.pullRun(ID, meta, Hh, K, seq, {
  gripText: `Overhand, grip points ${2 * GZ} cm apart`,
  kin: ({ set, Wh }) => { const L = require('./lib'); const W2 = L.fk(Hh.solve(K.m2), Hh.contacts); set('Elbow flexion', 'setup', `${F.deg(B.elbowOf(W2))} at the bottom of the partial range`); set('Chin height', 'setup', `Chin ${Math.round(Hh.barH - require('./families/hips').bottomOf(W2, 'jaw'))} cm below the bar at 90 degrees`); set('Tempo', 'setup', 'Bent-arm hang 0.6 s'); set('Tempo', 'peak', '0.9 s up, 0.4 s hold, 1.4 s down'); },
});
