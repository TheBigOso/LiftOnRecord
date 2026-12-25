// Sternum Pull-up (Gironda):
// overhand grip a little wider than the shoulders on a free-standing pull-up bar. From a dead hang, set the shoulder
// blades, then pull while leaning the whole body back and arching the upper back, so the lower chest (sternum), not the
// chin, comes to the bar: at the top the trunk is about 35-40 degrees back from vertical, elbows fully bent and driven
// down and back, the shoulder blades squeezed together. Lower under control to the hang. Bilateral. Same bar, grip and
// solver as author-explosive-pull-up.js (b7-22 hangSet / pullRun; hands planted on the bar).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'sternum-pull-up-gironda';
const meta = F.meta({
  id: ID, name: 'Sternum Pull-up (Gironda)', url: '',
  aliases: ['Gironda sternum chin', 'Chest-to-bar lean-back pull-up', 'Sternum chin-up'], bodyPart: 'Back (lats and mid-back)', secondary: ['Arms (biceps, forearms)', 'Shoulders (rear deltoids)', 'Core'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (shoulder extension and adduction, scapular retraction, elbow flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: F.both('lats', 'rhomboids_midtrap'), synergist: F.both('biceps', 'post_deltoid', 'pec', 'forearm_flexors'), stabilizer: ['core', ...F.both('obliques', 'spinal_extensors', 'infraspinatus', 'serratus')], lengthened: [] },
  notes: F.notes2({ lats: 'Prime mover: the lean back turns the pull into shoulder extension, toward a row (Youdas 2010; clinical opinion).', rhomboids_midtrap: 'Squeeze the shoulder blades together as the sternum meets the bar (clinical opinion).', biceps: 'Bend the elbows fully (Youdas 2010).', post_deltoid: 'Pulls the elbows down and back past the trunk (clinical opinion).', pec: 'Lower fibres help bring the arms down (Youdas 2010).', forearm_flexors: 'Hold the bar (clinical opinion).', core: 'Holds the body line as it leans back (clinical opinion).', obliques: 'Steady the trunk (clinical opinion).', spinal_extensors: 'Arch the upper back to bring the chest up to the bar (clinical opinion).', infraspinatus: 'Centres the shoulder (clinical opinion).', serratus: 'Controls the shoulder blades in the hang (clinical opinion).' }),
  breathing: { pattern: 'Breathe out as you pull up, breathe in on the way down.', cadence: 'About 1.4 s up, 2 s down' },
  rx: { sets: '3-4', reps: '4-8', tempo: '1-1-2-1', rest: '2 min', load: 'Bodyweight', progression: 'More reps, then a pause with the sternum at the bar' },
  phases: [
    { id: 'hang', label: 'Dead hang', end: 0.8, cue: 'Dead hang, overhand grip a little wider than the shoulders.', w: 0.1 },
    { id: 'set', label: 'Set', end: 1.1, cue: 'Pull the shoulder blades down and back.', w: 0.4 },
    { id: 'pull', label: 'Pull and lean back', end: 2.5, breath: 'exhale', cue: 'Pull and lean back, arching the upper back, until the lower chest touches the bar.', w: 1 },
    { id: 'top', label: 'Sternum to bar', end: 2.9, breath: 'hold', cue: 'Elbows down and back, shoulder blades squeezed, chest at the bar.', w: 1 },
    { id: 'lower', label: 'Lower', end: 4.9, breath: 'inhale', cue: 'Lower under control back to straight arms.', w: 0.5 },
    { id: 'reset', label: 'Reset', end: 5.6, cue: 'Settle in the hang, then go again.', w: 0.1 },
  ],
  mistakes: [['Stopping with the chin at the bar', 'Keep pulling and leaning back until the sternum reaches the bar.'], ['Kipping', 'Start every rep from a still hang.'], ['Shrugging at the top', 'Drive the elbows down and squeeze the shoulder blades.'], ['Dropping on the way down', 'Lower under control.']],
  kin: [['Elbow flexion', 'Straight arms to full elbow bend (clinical opinion)', ['youdas2010']], ['Grip', 'Overhand, a little wider than the shoulders (clinical opinion)', []], ['Chin height', 'Lower chest reaches the bar (clinical opinion)', []], ['Shoulder blades', 'Depressed and retracted at the top (clinical opinion)', []], ['Body lean', 'About 30-45 degrees back from vertical at the top (clinical opinion)', []], ['Tempo', 'About 1.5 s up, 2 s down (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(['Shoulder or elbow pain: shorten the range and skip the full lean back.']), { modify: ['Pull to the upper chest with a smaller lean.'], regressions: ['Pull-up.', 'Inverted row.'], progressions: ['Pause with the sternum at the bar.', 'Weighted sternum pull-up.'] }),
  act: F.act2({ lats: [0.15, 0.9], rhomboids_midtrap: [0.15, 0.85], biceps: [0.1, 0.75], post_deltoid: [0.1, 0.6], pec: [0.05, 0.3], forearm_flexors: [0.4, 0.75], core: [0.15, 0.45], obliques: [0.1, 0.25], spinal_extensors: [0.1, 0.5], infraspinatus: [0.15, 0.35], serratus: [0.15, 0.3] }),
  cite: ['youdas2010'],
  guides: [{ id: 'path', kind: 'path', joint: 'spine_t6', from: 1.1, to: 2.5, label: 'Sternum travels up and back to the bar' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 26;
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(6), pole: { r: [0.35, -0.25, 1], l: [0.35, -0.25, -1] }, plane: [20, 45] });
const TOPP = +(process.env.TOPP || 22);
const K = B.pullKeys({ topFlex: 150, topPitch: TOPP, clear: { dir: [-0.5, 0], min: 0.8 } });
K.top.spine = [-6, -12, -12]; K.top.neck = [-8, -8]; K.top.sc = { protract: -22, elevate: -10 }; K.top.legs = B.legs(10, 30, -28);
K.m3.flex = 125; K.m3.pitch = TOPP * 0.7; K.m3.spine = [-5, -9, -10]; K.m3.neck = [-6, -6]; K.m3.sc = { protract: -18, elevate: -8 };
K.m2.pitch = TOPP * 0.4; K.m2.spine = [-3, -6, -7];
K.m1.pitch = TOPP * 0.15;
const seq = [['hang', 0], ['hang', 0.8], ['scap', 1.1], ['m1', 1.55], ['m2', 1.95], ['m3', 2.25], ['top', 2.5], ['top', 2.9], ['m3', 3.3], ['m2', 3.8], ['m1', 4.35], ['scap', 4.75], ['hang', 4.95], ['hang', 5.6]];
F.pullRun(ID, meta, Hh, K, seq, {
  gripText: `Overhand, grip points ${2 * GZ} cm apart`,
  chinOf: (poses) => { const W = L.fk(poses.top, Hh.contacts); return W.spine_t6.p[1] - 212; },
  minChin: -40,
  kin: ({ set, Wt }) => {
    const lean = Math.round(Math.atan2(Wt.pelvis.p[0] - Wt.neck_c7.p[0], Wt.neck_c7.p[1] - Wt.pelvis.p[1]) * 180 / Math.PI);
    set('Body lean', 'setup', 'Vertical in the dead hang'); set('Body lean', 'peak', `Trunk about ${Math.abs(lean)}° back from vertical at the top`);
    set('Chin height', 'peak', `Lower chest at the bar: sternum level ${Math.round(212 - Wt.spine_t6.p[1])} cm below the bar centre`); set('Tempo', 'setup', 'Hang 0.8 s, set 0.3 s'); set('Tempo', 'peak', `1.4 s up, 0.4 s at the top, 2 s down`);
  },
});
