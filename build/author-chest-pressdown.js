// Chest Pressdown: standing tall, feet
// hip width (planted leg contacts), palms pressed together in front of the face with the fingers up and the elbows out.
// Squeezing the palms hard, the hands press straight down in front of the body to the level of the navel (fingers turning
// forward), then rise back to the face without easing the squeeze. Bilateral and symmetric: right arm solved (wrist point,
// finger and palm direction, hand surface on the midline), left copied (family b7-25.js).
const L = require('./lib');
const { r1 } = L;
const S = require('./families/b7-25');

const ID = 'chest-pressdown';
const meta = S.spec({
  id: ID, name: 'Chest Pressdown', url: '',
  aliases: ['Prayer pressdown', 'Standing palm press down', 'Palm squeeze pressdown'], secondary: ['Shoulders', 'Upper Arms'],
  mechanics: 'Compound (isometric palm squeeze with shoulder extension and elbow movement)',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'triceps*'], stabilizer: ['serratus*', 'core', 'forearm_flexors*'] },
  notes: { pec: 'Main target: the palm squeeze is horizontal adduction held isometrically; the lower chest helps press down.', ant_deltoid: 'Holds the arms in front of the body.', triceps: 'Extends the elbows as the hands press down.', serratus: 'Holds the shoulder blades on the ribs.', core: 'Holds the trunk still.', forearm_flexors: 'Keep the hands firm against each other.' },
  breathing: ['Breathe out as the hands press down, breathe in as they rise.', 'About 1.5 s down, 1.5 s up'],
  rx: ['2-3', '10-15', '1.5-0.5-1.5-0', '3-5 times a week', 'Squeeze harder, slower; then a plate squeeze'],
  phases: [
    ['setup', 'Palms together at the face', 0, 0.8, 'natural', 0.35, 'Stand tall; palms pressed together in front of the face, fingers up, elbows out.'],
    ['press', 'Press down', 0.8, 2.4, 'exhale', 0.85, 'Squeeze hard and press the hands straight down in front of you.'],
    ['squeeze', 'Squeeze at the navel', 2.4, 2.9, 'exhale', 0.9, 'Hands at the navel, keep squeezing, shoulders down.'],
    ['rise', 'Back up', 2.9, 4.5, 'inhale', 0.5, 'Raise the hands back to the face, still squeezing.'],
    ['reset', 'Reset', 4.5, 5.0, 'natural', 0.35, 'Reset and go again.'],
  ],
  mistakes: [['Shrugging at the top', 'Keep the shoulders down as the hands rise.'], ['Losing the squeeze', 'Press the palms together for the whole rep.'], ['Leaning forward', 'Stand tall and brace.'], ['Hands drifting away from the body', 'Keep them a hand length in front of you.']],
  kin: [['Palm squeeze', 'Palms pressed together throughout (clinical opinion)'], ['Hand path', 'Straight down from the face to the navel (clinical opinion)'], ['Elbow flexion', 'Elbows bent and out, opening a little at the bottom (clinical opinion)']],
  safety: { modify: ['Wrist discomfort: point the fingers forward throughout.'], regressions: ['Squeeze at chest height only.'], progressions: ['Slower tempo.', 'Squeeze a plate.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.4, label: 'Hands press straight down' }],
});

const { base, contacts } = S.standBase();
const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p, Y0 = r1(Sh[1] + 12), Y1 = r1(W0.pelvis.p[1] + 14), XH = r1(Sh[0] + 25);
const D2R = Math.PI / 180;
const key = (u) => ({ sc: { protract: 4, elevate: r1(3 - 5 * u) }, r: { at: [XH + 2 * u, Y0 + (Y1 - Y0) * u, 3], fing: [Math.sin(u * 75 * D2R), Math.cos(u * 75 * D2R), 0], palm: [0, 0, -1], touch: 0.7, axial: 30 }, l: 'mirror' });
const keys = { top: key(0), d1: key(0.25), d2: key(0.5), d3: key(0.75), bot: key(1), botHold: key(0.98) };
const { poses, errs } = S.solveKeys(base, keys, contacts);
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration, at = (a, b, f) => a + (b - a) * f;
const frames = [[0, 'top'], [P[0], 'top'], [at(P[0], P[1], 0.28), 'd1'], [at(P[0], P[1], 0.52), 'd2'], [at(P[0], P[1], 0.76), 'd3'], [P[1], 'bot'], [(P[1] + P[2]) / 2, 'botHold'], [P[2], 'bot'],
  [at(P[2], P[3], 0.24), 'd3'], [at(P[2], P[3], 0.48), 'd2'], [at(P[2], P[3], 0.72), 'd1'], [P[3], 'top'], [D, 'top']];
let gap = [99, -99];
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(frames), { probe: (W) => { const g = S.handGap(W); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; } });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bot, contacts), set = require('./families/hips').setKin(ex);
set('Palm squeeze', 'setup', `Palms together (hand gap ${gap[0].toFixed(1)} to ${gap[1].toFixed(1)} cm)`); set('Palm squeeze', 'peak', 'Unchanged through the rep');
set('Hand path', 'setup', `Hands ${r1(Wt.wrist_r.p[1] - Wt.shoulder_r.p[1])} cm above the shoulders`); set('Hand path', 'peak', `Down ${r1(Wt.wrist_r.p[1] - Wb.wrist_r.p[1])} cm to the navel`);
set('Elbow flexion', 'setup', `≈${Math.round(L.R.measures(Wt).elbowR)}° at the top`); set('Elbow flexion', 'peak', `≈${Math.round(L.R.measures(Wb).elbowR)}° at the bottom`);
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs)} gap ${gap.map((v) => v.toFixed(2))}`);
if (gap[0] < -0.8) { console.error('FAIL: hands pass through each other'); process.exitCode = 1; }
