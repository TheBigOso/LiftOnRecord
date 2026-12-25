// Corn Cob (Side to Side) Pull-up:
// overhand grip wider than the shoulders (grip points 70 cm apart) on a free-standing pull-up bar. Pull up to
// the bar, then, keeping the chin at bar height, slide the body along the bar toward the right hand (right elbow bends
// more, left arm opens), across to the left hand, back to the middle (like eating corn on the cob), and lower to a full
// hang. Both sides in one loop. Hands planted (b6-15 hang via families/b7-22 hangSet; the side keys use the archer
// solve: root height for the working elbow, sideways shift for the other elbow).
const L = require('./lib');
const { V } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'corn-cob-side-to-side-pull-up';
const meta = F.meta({
  id: ID, name: 'Corn Cob (Side to Side) Pull-up', url: '',
  aliases: ['Side-to-side pull-up', 'Typewriter pull-up', 'Corn cob pull-up'], bodyPart: 'Back (lats) and arms (biceps)', secondary: ['Arms (biceps, forearms)', 'Mid-back', 'Core'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (shoulder adduction and extension, elbow flexion, side-to-side traverse at the top)', plane: 'Frontal', side: 'bilateral', cam: 'front',
  muscles: PULL.muscles, notes: PULL.notes, breathing: { pattern: 'Breathe out on the pull, short breaths during the traverse, breathe in on the way down.', cadence: 'About 1 s up, 1 s per side, 2 s down' },
  rx: { sets: '3-4', reps: '3-6', tempo: '1-3-2-0', rest: '2 min', load: 'Bodyweight', progression: 'Slower traverse, more passes per rep' },
  phases: [
    { id: 'hang', label: 'Dead hang', end: 0.7, cue: 'Hang with the hands well wider than the shoulders.', w: 0.1 },
    { id: 'pull', label: 'Pull up', end: 1.9, breath: 'exhale', cue: 'Pull up until the chin reaches the bar.', w: 0.9 },
    { id: 'right', label: 'Slide right', end: 2.9, cue: 'Slide along the bar toward the right hand, chin at bar height.', w: 1 },
    { id: 'left', label: 'Slide left', end: 4.5, cue: 'Slide across to the left hand without dropping.', w: 1 },
    { id: 'centre', label: 'Back to the middle', end: 5.3, cue: 'Come back to the middle.', w: 1 },
    { id: 'lower', label: 'Lower', end: 7.2, breath: 'inhale', cue: 'Lower under control to straight arms.', w: 0.5 },
    { id: 'reset', label: 'Hang', end: 7.8, cue: 'Full hang before the next rep.', w: 0.1 },
  ],
  mistakes: [['Dropping during the traverse', 'Keep the chin at bar height all the way across.'], ['Kicking the legs to move', 'Move with the arms; legs still.'], ['Grip too narrow', 'Use a wide grip so there is room to travel.'], ['Rushing the slide', 'Move slowly from hand to hand.']],
  kin: [['Elbow flexion', 'Both elbows bent at the top; the elbow on the side you travel to bends most (clinical opinion)', ['youdas2010']], ['Grip', 'Overhand, about 1.5 times shoulder width (clinical opinion)', []], ['Body shift', 'Chin travels toward each hand at bar height (clinical opinion)', []], ['Chin height', 'Chin at or above the bar during the traverse (clinical opinion)', []], ['Tempo', 'About 1 s up, 1 s per side, 2 s down (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(), { modify: ['Shorter traverse.'], regressions: ['Archer pull-up.', 'Wide-grip pull-up with an isometric hold at the top.'], progressions: ['Typewriter pull-up with more passes.'] }),
  act: F.act2({ lats: [0.15, 0.9], biceps: [0.1, 0.8], rhomboids_midtrap: [0.15, 0.65], post_deltoid: [0.1, 0.5], pec: [0.05, 0.4], forearm_flexors: [0.4, 0.75], core: [0.15, 0.45], obliques: [0.1, 0.35], triceps: [0.1, 0.25], infraspinatus: [0.15, 0.35], serratus: [0.15, 0.3] }),
  cite: ['youdas2010'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 1.9, to: 4.5, label: 'Side to side at the top' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 35;
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(10), pole: { r: [0.35, -0.25, 1], l: [0.35, -0.25, -1] }, plane: [20, 0] });
const K = B.pullKeys({ topFlex: 132, topPitch: 5, hangFlex: 10 });
for (const k of Object.values(K)) k.clear = { dir: [-0.5, 0], min: 3 };
const T = K.top;
for (const s of ['r', 'l']) K[`side_${s}`] = Object.assign({}, T, { side: s, flex: 150, flexOther: 75, neckRot: s === 'r' ? [4, 6] : [-4, -6], clear: { dir: [-0.5, 0], min: 3 } });
for (const s of ['r', 'l']) K[`half_${s}`] = Object.assign({}, T, { side: s, flex: 142, flexOther: 105, neckRot: s === 'r' ? [2, 3] : [-2, -3], clear: { dir: [-0.5, 0], min: 3 } });
const seq = [['hang', 0], ['hang', 0.7], ['scap', 0.95], ['m1', 1.25], ['m2', 1.5], ['m3', 1.7], ['top', 1.9], ['half_r', 2.35], ['side_r', 2.9], ['side_r', 3.1], ['half_r', 3.45], ['top', 3.7], ['half_l', 4.05], ['side_l', 4.5], ['side_l', 4.7], ['half_l', 5.0], ['top', 5.3], ['m3', 5.65], ['m2', 6.1], ['m1', 6.6], ['scap', 7.05], ['hang', 7.2], ['hang', 7.8]];
F.pullRun(ID, meta, Hh, K, seq, {
  gripText: `Overhand, grip points ${2 * GZ} cm apart`,
  kin: ({ set, poses, Wh }) => { const Ws = L.fk(poses.side_r, Hh.contacts); set('Body shift', 'setup', 'Centred under the bar'); set('Body shift', 'peak', `Pelvis ${Math.round(Ws.pelvis.p[2] - Wh.pelvis.p[2])} cm toward the right hand; right elbow ${F.deg(B.elbowOf(Ws, 'r'))}, left ${F.deg(B.elbowOf(Ws, 'l'))}`); set('Tempo', 'setup', 'Hang 0.7 s'); set('Tempo', 'peak', '1.2 s up, about 1.5 s per side, 1.9 s down'); },
});
