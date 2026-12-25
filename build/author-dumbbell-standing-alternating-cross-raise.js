// Dumbbell Standing Alternating Cross Raise.
// Standing tall, feet hip width (planted), knees soft, dumbbells in front of the thighs with the palms facing
// them. The right arm rises forward and across the body, palm down and elbow soft, until the dumbbell is at shoulder
// height in front of the left shoulder, then lowers back to the right thigh; then the left arm crosses to the right. A
// cross-body front raise for the front deltoid and the upper (clavicular) chest. Bilateral, alternating.
const L = require('./lib');
const { r1 } = L;
const B = require('./families/b8-43');
const { F, S } = B;

const meta = B.meta({
  id: 'dumbbell-standing-alternating-cross-raise', name: 'Dumbbell Standing Alternating Cross Raise', url: '',
  aliases: ['Alternating cross-body front raise', 'Standing cross-body dumbbell raise', 'Dumbbell cross front raise'],
  bodyPart: 'Chest (upper pectoralis)', secondary: ['Shoulders (front deltoid)', 'Upper back (trapezius)', 'Core'], equipment: ['Dumbbell'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder flexion with horizontal adduction)', plane: 'Multiplanar', laterality: 'Bilateral (alternating)', side: 'bilateral',
  muscles: { target: ['pec*', 'ant_deltoid*'], synergist: ['lat_deltoid*', 'serratus*', 'upper_traps*'], stabilizer: ['infraspinatus*', 'obliques*', 'core'] },
  notes: { 'pec*': 'The clavicular head flexes the arm and pulls it across the body (clinical opinion from anatomy).', 'ant_deltoid*': 'Main shoulder flexor; the frontal raise loaded the anterior deltoid most among the raises tested (Coratella 2020).',
    'lat_deltoid*': 'Helps hold the arm up at shoulder height.', 'serratus*': 'Upward rotation of the shoulder blade.', 'upper_traps*': 'Upward rotation as the arm nears shoulder height.',
    'infraspinatus*': 'Rotator cuff: centres the humeral head.', 'obliques*': 'Resist the trunk twisting toward the working arm.', core: 'Keeps the trunk still.' },
  breathing: ['Breathe out as each arm rises, breathe in as it lowers.', 'About 1.4 s up, short pause, about 1.8 s down per arm'],
  rx: ['3', '8-12 per arm', 'Controlled, about 1.5 s up and 2 s down', '1-2 times a week', 'Add reps, then weight'],
  phases: [['setup', 'Dumbbells at the thighs', 0, 0.6, 'inhale', 0.15, 'Stand tall, feet hip width, knees soft, dumbbells in front of the thighs, palms facing them.'],
    ['raiseR', 'Right arm across', 0.6, 2.0, 'exhale', 1, 'Raise the right dumbbell forward and across, palm down, to shoulder height in front of the left shoulder.'],
    ['holdR', 'Hold', 2.0, 2.3, 'hold', 0.8, 'Elbow soft, shoulder down, trunk square.'],
    ['lowerR', 'Lower', 2.3, 4.1, 'inhale', 0.45, 'Lower along the same diagonal back to the right thigh.'],
    ['raiseL', 'Left arm across', 4.1, 5.5, 'exhale', 1, 'Now the left dumbbell across to the front of the right shoulder.'],
    ['holdL', 'Hold', 5.5, 5.8, 'hold', 0.8, 'Elbow soft, trunk square.'],
    ['lowerL', 'Lower', 5.8, 7.6, 'inhale', 0.45, 'Lower back to the left thigh.'],
    ['reset', 'Reset', 7.6, 8.2, 'hold', 0.15, 'Brief pause and repeat.']],
  mistakes: [['Twisting the trunk toward the dumbbell', 'Keep the hips and shoulders square; lighten the load.'], ['Lifting above shoulder height', 'Stop with the hand at shoulder height.'], ['Swinging the dumbbell up', 'Lift and lower slowly; no knee kick.']],
  kin: [['Shoulder flexion', 'To about shoulder height (about 90 degrees) (Coratella 2020 frontal raise)', ['coratella2020']], ['Cross-body reach', 'Hand ends in front of the opposite shoulder (clinical opinion)'], ['Elbow flexion', 'Soft, unchanged (clinical opinion)']],
  sources: ['coratella2020', 'campos2020'],
  safety: { cautions: ['Pain at the top of the shoulder in the cross-body position is a reason to stop short of it or raise straight forward instead.'], modify: ['Raise straight forward (front raise).'], regressions: ['Alternating front raise.', 'Seated version.'], progressions: ['Slower lowering.', 'Both arms crossing together, hands passing each other.'] },
  camera: 'front', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.0, label: 'Across the body' }],
});
const base = F.standing({ stance: 12, knee: 6 });
const key = (name, f) => { const elev = 20 + (88 - 20) * f, plane = 80 + 45 * B.ss(f * 1.15); return { name, plane, elev, axial: -60, flex: 10, pron: 160, palm: S.palmDown(elev, plane), sc: { protract: r1(2 + 8 * f), elevate: r1(4 * f * f) } }; };
const N = [['b', 0], ['r25', 0.25], ['r50', 0.5], ['r75', 0.75], ['top', 1]];
const { poses: P } = F.armKeys(base.pose, N.map(([n, f]) => key(n, f)), base.contacts);
const poses = { both: B.bi(base.pose, P.b) };
for (const [n] of N.slice(1)) { poses[`R_${n}`] = B.alt(base.pose, P[n], P.b); poses[`L_${n}`] = B.alt(base.pose, P.b, P[n]); }
const T = B.phaseT(meta), up = ['r25', 'r50', 'r75', 'top'], dn = ['r75', 'r50', 'r25'];
const rep1 = (sd, a, h, l) => [...B.run(up.map((k) => `${sd}_${k}`), T[a].start, T[a].end), [T[h].end, `${sd}_top`], ...B.run(dn.map((k) => `${sd}_${k}`).concat(['both']), T[l].start, T[l].end)];
const keyframes = B.kf([[0, 'both'], [0.6, 'both'], ...rep1('R', 'raiseR', 'holdR', 'lowerR'), ...rep1('L', 'raiseL', 'holdL', 'lowerL'), [8.2, 'both']]);
const W = (n) => L.fk(poses[n], base.contacts);
B.finish(meta, base, poses, keyframes, {
  props: F.DUMBBELLS, measure: 'kneeFlexion', measurePad: 3,
  kin: (set) => {
    const Wt = W('R_top');
    set('Shoulder flexion', 'setup', `≈${Math.round(S.humElev(W('both')))}°`); set('Shoulder flexion', 'peak', `≈${Math.round(S.humElev(Wt))}°`);
    set('Cross-body reach', 'setup', 'hands in front of the thighs'); set('Cross-body reach', 'peak', `right hand ${r1(-Wt.wrist_r.p[2])} cm past the midline at ${r1(Wt.wrist_r.p[1] - Wt.shoulder_r.p[1])} cm from shoulder height`);
    set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(W('both')))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
  },
});
