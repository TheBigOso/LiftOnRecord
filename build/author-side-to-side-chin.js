// Side To Side Chin: underhand
// grip a little wider than the shoulders (grip points 60 cm apart) on a free-standing pull-up bar. From a dead hang pull
// up toward the right hand (right elbow bends fully, left arm stays more open, chin finishes over the bar beside the right
// hand), lower to a full hang, then pull up toward the left hand. Both sides in one loop (alternating). Hands planted
// (b6-15 hang via families/b7-22 hangSet; the side keys use the archer solve: root height for the working elbow,
// sideways shift for the other elbow).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'side-to-side-chin';
const meta = F.meta({
  id: ID, name: 'Side To Side Chin', url: '',
  aliases: ['Side-to-side chin-up', 'Alternating side chin-up', 'Underhand side-to-side pull-up'], bodyPart: 'Back (lats) and arms (biceps)', secondary: ['Arms (biceps, forearms)', 'Mid-back', 'Core (obliques)'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (shoulder extension and adduction, elbow flexion, lateral shift)', plane: 'Frontal', side: 'bilateral', cam: 'front',
  muscles: PULL.muscles, notes: PULL.notes, breathing: { pattern: 'Breathe out as you pull to each side, breathe in as you lower.', cadence: 'About 1.2 s up, 1.8 s down each side' },
  rx: { sets: '3-4', reps: '3-6 each side', tempo: '1-1-2-0', rest: '2 min', load: 'Bodyweight', progression: 'More reps, then pull further toward each hand' },
  phases: [
    { id: 'hang', label: 'Dead hang', end: 0.8, cue: 'Hang with an underhand grip a little wider than the shoulders.', w: 0.1 },
    { id: 'right', label: 'Pull to the right', end: 2.3, breath: 'exhale', cue: 'Pull up toward the right hand, chin over the bar beside it.', w: 1 },
    { id: 'lower_r', label: 'Lower', end: 4.4, breath: 'inhale', cue: 'Lower under control to straight arms.', w: 0.5 },
    { id: 'left', label: 'Pull to the left', end: 5.9, breath: 'exhale', cue: 'Pull up toward the left hand.', w: 1 },
    { id: 'lower_l', label: 'Lower', end: 8.0, breath: 'inhale', cue: 'Lower to a full hang.', w: 0.5 },
    { id: 'reset', label: 'Hang', end: 8.6, cue: 'Settle before the next rep.', w: 0.1 },
  ],
  mistakes: [['Pulling straight up the middle', 'Aim the chin at one hand, then the other.'], ['Twisting or kicking', 'Keep the hips square and the legs still.'], ['Half reps', 'Straight arms at the bottom of every rep.'], ['Grip too narrow', 'Hands a little wider than the shoulders give room to shift.']],
  kin: [['Elbow flexion', 'The elbow on the side you pull to bends fully; the other stays more open (clinical opinion)', ['youdas2010']], ['Grip', 'Underhand, a little wider than shoulder width (clinical opinion)', []], ['Body shift', 'Chin travels toward the working hand (clinical opinion)', []], ['Chin height', 'Chin clears the bar on each side (clinical opinion)', []], ['Tempo', 'About 1.2 s up, 1.8 s down (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(), { modify: ['Smaller side shift.'], regressions: ['Chin-up.', 'Band-assisted side-to-side chin.'], progressions: ['Archer chin-up.'] }),
  act: F.act2({ lats: [0.15, 0.9], biceps: [0.1, 0.85], rhomboids_midtrap: [0.15, 0.6], post_deltoid: [0.1, 0.45], pec: [0.05, 0.4], forearm_flexors: [0.4, 0.75], core: [0.15, 0.45], obliques: [0.1, 0.35], triceps: [0.1, 0.25], infraspinatus: [0.15, 0.3], serratus: [0.15, 0.3] }),
  cite: ['youdas2010'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 0.8, to: 5.9, label: 'Toward each hand' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 30;
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.under(4), pole: { r: [1, -0.3, 0.6], l: [1, -0.3, -0.6] }, plane: [30, 60] });
const P = B.pullKeys({ topFlex: 142, topPitch: 5, hangFlex: 10 });
const K = { hang: P.hang, scap: P.scap };
const STEPS = [['1', P.m1, 60, 40], ['2', P.m2, 100, 62], ['3', P.m3, 128, 78], ['t', P.top, 150, 90]];
for (const s of ['r', 'l']) for (const [n, base, fl, fo] of STEPS) K[`${s}${n}`] = Object.assign({}, base, { side: s, flex: fl, flexOther: fo, neckRot: s === 'r' ? [3, 4] : [-3, -4], clear: { dir: [-0.5, 0], min: 3 } });
const seq = [['hang', 0], ['hang', 0.8], ['scap', 1.05], ['r1', 1.4], ['r2', 1.75], ['r3', 2.0], ['rt', 2.3], ['rt', 2.6], ['r3', 2.95], ['r2', 3.35], ['r1', 3.85], ['scap', 4.25], ['hang', 4.4], ['hang', 4.65], ['scap', 4.9], ['l1', 5.2], ['l2', 5.5], ['l3', 5.7], ['lt', 5.9], ['lt', 6.2], ['l3', 6.55], ['l2', 6.95], ['l1', 7.45], ['scap', 7.85], ['hang', 8.0], ['hang', 8.6]];
F.pullRun(ID, meta, Hh, K, seq, {
  gripText: `Underhand, grip points ${2 * GZ} cm apart`,
  chinOf: (poses) => Math.min(H.bottomOf(L.fk(poses.rt, Hh.contacts), 'jaw'), H.bottomOf(L.fk(poses.lt, Hh.contacts), 'jaw')) - Hh.barH,
  kin: ({ set, poses, Wh }) => { const Ws = L.fk(poses.rt, Hh.contacts); set('Elbow flexion', 'setup', `${F.deg(B.elbowOf(Wh))} in the dead hang`); set('Elbow flexion', 'peak', `Pulling right: right elbow ${F.deg(B.elbowOf(Ws, 'r'))}, left ${F.deg(B.elbowOf(Ws, 'l'))}`); set('Body shift', 'setup', 'Centred under the bar'); set('Body shift', 'peak', `Pelvis ${Math.round(Ws.pelvis.p[2] - Wh.pelvis.p[2])} cm toward the right hand`); set('Tempo', 'setup', 'Hang 0.8 s'); set('Tempo', 'peak', '1.25 s up, 0.3 s hold, 1.8 s down each side'); },
});
