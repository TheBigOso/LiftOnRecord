// Dumbbell Standing Shoulder Press to Pec Dec:
// standing, feet hip width. Dumbbells at shoulder height with the forearms vertical and palms forward (the bottom of a
// standing dumbbell press). Press both dumbbells overhead and lower back to the shoulders; then, keeping the elbows at
// shoulder height and bent 90 degrees, bring the elbows and forearms together in front of the face (a pec-dec squeeze),
// open back out to the goalpost and repeat. Bilateral.
// Press keys: b4-shoulders2 pressKeys on the standing base (as the standing dumbbell overhead press); pec-dec keys: the
// joint channels of the bodyweight standing pec dec (src/exercises/bodyweight-standing-pec-dec.json) with the closing
// stopped where the two dumbbells meet.
const B = require('./families/b8-20');
const { L } = B;
const { V, r1, clone } = L;
const Y = require('./families/b7-19');
const S2 = require('./families/b4-shoulders2');
let PK = null;
const press = (k) => (bp) => { if (!PK) PK = S2.pressKeys(bp, { bottom: 0, p25: 0.25, p50: 0.5, p75: 0.75, top: 1 }, { plane: 30, elev0: 82 }).poses; return clone(PK[k]); };
const CLOSE = +(process.env.CLOSE ?? 76);
const OPEN = { sh: { plane: -2, elev: 86, axial: -88 }, el: 90, wr: { pron: 85 }, sc: { protract: -6, elevate: 4 } };
const SHUT = { sh: { plane: CLOSE, elev: 88, axial: -90 }, el: 88, wr: { pron: 0 }, sc: { protract: 10, elevate: 4 } };
const arms = { open: OPEN, mid: Y.lerpArm(OPEN, SHUT, 0.5), shut: SHUT, sq: { ...SHUT, sc: { protract: 12, elevate: 4 } } };
B.standArms({
  id: 'dumbbell-standing-shoulder-press-to-pec-dec', name: 'Dumbbell Standing Shoulder Press to Pec Dec', url: '',
  aliases: ['Dumbbell press to elbow squeeze', 'Shoulder press to goalpost squeeze', 'Standing press and pec-deck combo'],
  bodyPart: 'Shoulders (deltoids)', secondary: ['Chest (pecs)', 'Upper arms (triceps)'], equipment: ['Dumbbell (two)'], difficulty: 'Intermediate',
  mechanics: 'Compound (overhead press plus horizontal adduction)', plane: 'Multiplanar', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*', 'pec*'], synergist: ['triceps*', 'upper_traps*', 'serratus*'], stabilizer: ['core', 'infraspinatus*', 'forearm_flexors*'] },
  notes: { ant_deltoid: 'Presses overhead and brings the elbows together in front (Campos 2020).', lat_deltoid: 'Drives the press and holds the elbows at shoulder height (Campos 2020).', pec: 'Horizontal adduction brings the elbows together (Welsch 2005 on fly-type work).',
    triceps: 'Straightens the elbows in the press (clinical opinion).', serratus: 'Upward rotation overhead and protraction in the squeeze (Ludewig 2004).' },
  breathing: ['Breathe out as you press and as you squeeze; in on the way back.', 'About 1.5 s up, 2 s down, 1 s in, 1 s out'],
  rx: ['3', '8-10 (press + squeeze = 1 rep)', '1.5-0-2 press, 1-0.5-1 squeeze', '2 times a week', 'Light to moderate dumbbells; the squeeze at shoulder height limits the load.'],
  phases: [['setup', 'Dumbbells at the shoulders', 0, 0.8, 'natural', 0.2, 'Stand tall, dumbbells at shoulder height, forearms vertical, palms forward.'],
    ['press', 'Press', 0.8, 2.3, 'exhale', 0.9, 'Press both dumbbells overhead.'],
    ['top', 'Arms straight', 2.3, 2.7, 'hold', 0.7, 'Arms nearly straight over the head.'],
    ['lower', 'Lower', 2.7, 4.7, 'inhale', 0.5, 'Lower back to the shoulders.'],
    ['squeeze', 'Pec-dec squeeze', 4.7, 6.2, 'exhale', 0.8, 'Keep the elbows at shoulder height and bring them together in front of the face; squeeze.'],
    ['reset', 'Open', 6.2, 7.4, 'inhale', 0.3, 'Open the elbows back out to the goalpost, then back to the shoulders.']],
  mistakes: [['Elbows dropping in the squeeze', 'Keep the upper arms level with the shoulders.'], ['Leaning back in the press', 'Ribs down, press over the head.'], ['Banging the dumbbells together', 'Stop when they meet.'], ['Shrugging', 'Keep the neck long.']],
  kin: [['Shoulder elevation', 'From about 80-90 degrees at the shoulders to about 160-170 overhead (Campos 2020)', ['campos2020']], ['Elbow flexion', 'About 90 degrees at the shoulders and in the squeeze, nearly straight overhead (clinical opinion)', []], ['Horizontal adduction', 'Elbows from the goalpost to in front of the face (common coaching)', []], ['Tempo', 'Press about 1.5 s up and 2 s down; squeeze about 1 s in and 1 s out (clinical opinion)', []]],
  sources: ['campos2020', 'welsch2005', 'ludewig2004'],
  safety: { cautions: ['Shoulder pain in the goalpost position: keep the elbows a little lower and in front.'], regressions: ['Seated version.', 'Press and squeeze as separate sets.'], progressions: ['Pause in the squeeze.', 'Heavier dumbbells for the press.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 45, pitch: 12, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' } },
  guides: [], planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
}, {
  arms,
  extraPoses: { bottom: press('bottom'), p25: press('p25'), p50: press('p50'), p75: press('p75'), top: press('top'), topHold: (bp) => { const p = press('top')(bp); p.ch.elbow_r.flex = p.ch.elbow_l.flex = r1(p.ch.elbow_r.flex + 2); return p; } },
  seq: [[0, 'bottom'], [0.8, 'bottom'], [1.2, 'p25'], [1.55, 'p50'], [1.9, 'p75'], [2.3, 'top'], [2.7, 'topHold'], [3.25, 'p75'], [3.75, 'p50'], [4.2, 'p25'], [4.7, 'bottom'], [4.95, 'open'],
    [5.35, 'mid'], [5.8, 'shut'], [6.2, 'sq'], [6.6, 'mid'], [7.0, 'open'], [7.4, 'bottom']],
  kin: (W) => ({
    'Shoulder elevation': [`${B.dg(B.humElev(W('bottom')))} at the shoulders`, `${B.dg(B.humElev(W('top')))} overhead`],
    'Elbow flexion': [`${B.dg(B.elbowAng(W('bottom')))} at the shoulders`, `${B.dg(B.elbowAng(W('top')))} overhead; ${B.dg(B.elbowAng(W('shut')))} in the squeeze`],
    'Horizontal adduction': ['Goalpost: elbows out to the sides', `Elbows ${r1(2 * W('shut').elbow_r.p[2])} cm apart in front of the face`],
    Tempo: ['0.8 s at the shoulders', '1.5 s up, 0.4 s top, 2 s down, 1.5 s squeeze in, 1.2 s out'],
  }),
});
