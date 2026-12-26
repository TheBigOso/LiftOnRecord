// Lying Floor Svend Press: lying on the
// back on the floor, knees bent and feet flat (planted leg contacts), palms pressed hard together over the lower chest with
// the fingers pointing up and the elbows out. Squeezing the palms together, the hands press straight up until the arms are
// almost straight over the shoulders, pause with the squeeze, then lower back to just above the chest. Bodyweight (no load
// is named; the weighted version is weighted-lying-svend-press). Bilateral and symmetric: the right arm is solved (wrist
// point, finger and palm direction, hand surface on the midline) and copied to the left (family b7-25.js); lying base from
// b4-floorpush lieFloor.
const L = require('./lib');
const { V, r1 } = L;
const B4 = require('./families/b4-floorpush');
const H = require('./families/hips');
const S = require('./families/b7-25');

const ID = 'lying-floor-svend-press';
const meta = S.spec({
  id: ID, name: 'Lying Floor Svend Press', url: '', camera: 'side',
  aliases: ['Lying palm squeeze press', 'Floor prayer press', 'Supine Svend press'], secondary: ['Shoulders', 'Upper Arms'], equipment: ['Body weight', 'Mat'],
  mechanics: 'Compound (isometric palm squeeze with a vertical press)', planted: ['leg_r', 'leg_l'],
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'triceps*'], stabilizer: ['serratus*', 'core', 'forearm_flexors*'] },
  notes: { pec: 'Main target: the palm squeeze is horizontal adduction held isometrically while the arms press up.', ant_deltoid: 'Raises the arms toward the ceiling.', triceps: 'Straightens the elbows.', serratus: 'Lets the shoulder blades reach at the top.', core: 'Keeps the back still on the floor.', forearm_flexors: 'Keep the palms firm against each other.' },
  breathing: ['Breathe out as you press up, breathe in as the hands come back down.', 'About 1.5 s up, 1 s squeeze, 1.5 s down'],
  rx: ['2-3', '10-15', '1.5-1-1.5-0', '3-5 times a week', 'Squeeze harder and hold longer, then squeeze a dumbbell or plate'],
  phases: [
    ['setup', 'Palms together over the chest', 0, 0.8, 'natural', 0.35, 'Lie on your back, knees bent, feet flat; palms pressed together over the lower chest, fingers up, elbows out.'],
    ['press', 'Press up', 0.8, 2.3, 'exhale', 0.8, 'Squeeze the palms hard and press them straight up.'],
    ['squeeze', 'Squeeze at the top', 2.3, 3.2, 'exhale', 0.9, 'Arms almost straight over the shoulders; keep squeezing.'],
    ['lower', 'Lower', 3.2, 4.7, 'inhale', 0.5, 'Lower the hands back to just above the chest, still squeezing.'],
    ['reset', 'Reset', 4.7, 5.2, 'natural', 0.35, 'Reset and go again.'],
  ],
  mistakes: [['Letting the squeeze go soft', 'Press the palms together for the whole rep.'], ['Arching the low back', 'Keep the back flat on the floor.'], ['Shrugging toward the ears', 'Keep the shoulders down.'], ['Bouncing the elbows on the floor', 'Stop the hands just above the chest.']],
  kin: [['Palm squeeze', 'Palms pressed together throughout (clinical opinion)'], ['Elbow flexion', 'Well bent at the chest, almost straight at the top (clinical opinion)'], ['Hand path', 'Straight up over the lower chest and shoulders (clinical opinion)']],
  safety: { modify: ['Wrist discomfort: point the fingers toward the head.'], regressions: ['Squeeze at the chest only.'], progressions: ['Squeeze a dumbbell or plate (weighted lying Svend press).'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.3, label: 'Hands press straight up' }],
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [183, 0.6, 61] }],
});
const { base, contacts } = B4.lieFloor({});
const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p;
const chestTop = (() => { const g = L.R.shapeWorld(W0, L.rig.shapes.find((s) => s.id === 'chest')); return g.c[1] + Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); })();
const BOT = [Sh[0] + 9, chestTop + 6, 3], TOP = [Sh[0] + 4, Sh[1] + Math.sqrt(L.reach(14) ** 2 - (Sh[2] - 3) ** 2 - 25), 3];
const key = (u) => ({ sc: { protract: r1(-2 + 10 * u), elevate: 0 }, r: { at: BOT.map((v, i) => v + (TOP[i] - v) * u), wAt: 2, fing: V.norm([0.25 - 0.45 * u, 0.6 + 0.4 * (1 - u) * 0, -0.02].map((v, i) => (i === 1 ? 1 - 0.3 * u : v))), palm: [0, 0, -1], touch: 0.7, axial: 0 }, l: 'mirror' });
const keys = { bot: key(0), u1: key(0.25), u2: key(0.5), u3: key(0.75), top: key(1), topHold: key(0.985) };
const { poses, errs } = S.solveKeys(base, keys, contacts);
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration, at = (a, b, f) => a + (b - a) * f;
const frames = [[0, 'bot'], [P[0], 'bot'], [at(P[0], P[1], 0.28), 'u1'], [at(P[0], P[1], 0.52), 'u2'], [at(P[0], P[1], 0.76), 'u3'], [P[1], 'top'], [(P[1] + P[2]) / 2, 'topHold'], [P[2], 'top'],
  [at(P[2], P[3], 0.24), 'u3'], [at(P[2], P[3], 0.48), 'u2'], [at(P[2], P[3], 0.72), 'u1'], [P[3], 'bot'], [D, 'bot']];
let gap = [99, -99];
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(frames), { probe: (W) => { const g = S.handGap(W); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; } });
const Wb = L.fk(poses.bot, contacts), Wt = L.fk(poses.top, contacts), set = H.setKin(ex);
set('Palm squeeze', 'setup', `Palms together over the chest (hand gap ${gap[0].toFixed(1)} to ${gap[1].toFixed(1)} cm)`); set('Palm squeeze', 'peak', 'Unchanged through the press');
set('Elbow flexion', 'setup', `≈${Math.round(L.R.measures(Wb).elbowR)}° at the bottom`); set('Elbow flexion', 'peak', `≈${Math.round(L.R.measures(Wt).elbowR)}° at the top`);
set('Hand path', 'setup', `Wrists ${r1(Wb.wrist_r.p[1] - chestTop)} cm above the chest`); set('Hand path', 'peak', `Up ${r1(Wt.wrist_r.p[1] - Wb.wrist_r.p[1])} cm`);
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs)} gap ${gap.map((v) => v.toFixed(2))}`);
if (gap[0] < -0.8) { console.error('FAIL: hands pass through each other'); process.exitCode = 1; }
