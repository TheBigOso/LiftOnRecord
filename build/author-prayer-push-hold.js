// Prayer Push Hold: standing tall, feet
// hip width (planted leg contacts), palms pressed together in front of the chest with the fingers up and the elbows out.
// Squeezing hard, the hands push straight forward to almost straight arms at chest height and are held there for a long
// isometric squeeze, then drawn back to the chest. Bilateral and symmetric: the right arm is solved (wrist point, finger and
// palm direction, hand surface on the midline) and copied to the left (family b7-25.js).
const L = require('./lib');
const { V, r1 } = L;
const S = require('./families/b7-25');

const ID = 'prayer-push-hold';
const meta = S.spec({
  id: ID, name: 'Prayer Push Hold', url: '',
  aliases: ['Isometric prayer press', 'Standing palm press hold', 'Prayer squeeze hold'], secondary: ['Shoulders', 'Upper Arms'],
  mechanics: 'Isometric (palm squeeze held at arm length)',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'triceps*'], stabilizer: ['serratus*', 'core', 'forearm_flexors*'] },
  notes: { pec: 'Main target: the palm squeeze is horizontal adduction held isometrically.', ant_deltoid: 'Holds the arms up in front at chest height.', triceps: 'Keeps the elbows nearly straight.', serratus: 'Holds the shoulder blades forward around the ribs.', core: 'Holds the trunk still.', forearm_flexors: 'Keep the hands firm against each other.' },
  breathing: ['Breathe out as you push the hands forward; keep breathing slowly through the hold; breathe in on the way back.', 'Steady breathing through a 5 s hold'],
  rx: ['2-3', '3-5 holds of 10-20 s', 'Push 1.5 s, hold, return 1.5 s', '3-5 times a week', 'Longer holds, then a plate or dumbbell squeeze press'],
  phases: [
    ['setup', 'Palms together at the chest', 0, 0.8, 'natural', 0.3, 'Stand tall, feet hip width; palms pressed together in front of the chest, fingers up, elbows out.'],
    ['push', 'Push the hands forward', 0.8, 2.2, 'exhale', 0.75, 'Squeeze the palms hard and push them straight forward at chest height.'],
    ['hold', 'Hold the squeeze', 2.2, 7.2, 'natural', 0.9, 'Arms almost straight; keep squeezing and breathing, shoulders down.'],
    ['return', 'Back to the chest', 7.2, 8.6, 'inhale', 0.5, 'Draw the hands back to the chest without easing the squeeze.'],
    ['reset', 'Reset', 8.6, 9.2, 'natural', 0.3, 'Relax for a breath and go again.'],
  ],
  mistakes: [['Holding the breath', 'Breathe slowly through the hold.'], ['Shrugging', 'Keep the shoulders down away from the ears.'], ['Letting the squeeze go soft', 'Press the palms together for the whole hold.'], ['Leaning back', 'Brace the trunk and stand tall.']],
  kin: [['Palm squeeze', 'Palms pressed together throughout (clinical opinion)'], ['Elbow flexion', 'Well bent at the chest, almost straight in the hold (clinical opinion)'], ['Hold', 'Isometric holds of 10-20 s (clinical opinion)']],
  safety: { cautions: ['Avoid holding the breath during long holds, especially with high blood pressure.'], modify: ['Wrist discomfort: point the fingers forward.'], regressions: ['Hold at the chest without pushing out.'], progressions: ['Longer holds.', 'Squeeze a plate or dumbbell.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.2, label: 'Hands push straight forward' }],
});

const { base, contacts } = S.standBase();
const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p, CH_Y = r1((Sh[1] + W0.neck_c7.p[1]) / 2 - 8);
const X0 = r1(Sh[0] + 22), X1 = r1(Sh[0] + Math.sqrt(L.reach(18) ** 2 - (CH_Y - Sh[1]) ** 2 - (Sh[2] - 3) ** 2));
const key = (u) => ({ sc: { protract: r1(2 + 8 * u), elevate: 0 }, r: { at: [X0 + (X1 - X0) * u, CH_Y, 3], wAt: 2, fing: [Math.sin(u * 70 * Math.PI / 180), Math.cos(u * 70 * Math.PI / 180), 0], palm: [0, 0, -1], touch: 0.7, axial: 30 }, l: 'mirror' });
const keys = { chest: key(0), o1: key(0.25), o2: key(0.5), o3: key(0.75), out: key(1), outHold: key(0.985) };
const { poses, errs } = S.solveKeys(base, keys, contacts);
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration;
const frames = [[0, 'chest'], [P[0], 'chest'], [P[0] + (P[1] - P[0]) * 0.3, 'o1'], [P[0] + (P[1] - P[0]) * 0.55, 'o2'], [P[0] + (P[1] - P[0]) * 0.8, 'o3'], [P[1], 'out'], [(P[1] + P[2]) / 2, 'outHold'], [P[2], 'out'],
  [P[2] + (P[3] - P[2]) * 0.2, 'o3'], [P[2] + (P[3] - P[2]) * 0.45, 'o2'], [P[2] + (P[3] - P[2]) * 0.7, 'o1'], [P[3], 'chest'], [D, 'chest']];
let gap = [99, -99];
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(frames), { probe: (W) => { const g = S.handGap(W); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; } });
const Wc = L.fk(poses.chest, contacts), Wo = L.fk(poses.out, contacts), mc = L.R.measures(Wc), mo = L.R.measures(Wo), set = require('./families/hips').setKin(ex);
set('Palm squeeze', 'setup', `Palms together at the chest (hand gap ${gap[0].toFixed(1)} to ${gap[1].toFixed(1)} cm)`); set('Palm squeeze', 'peak', 'Unchanged through the hold');
set('Elbow flexion', 'setup', `≈${Math.round(mc.elbowR)}° at the chest`); set('Elbow flexion', 'peak', `≈${Math.round(mo.elbowR)}° in the hold, hands ${r1(Wo.wrist_r.p[0] - Wo.shoulder_r.p[0])} cm in front of the shoulders`);
set('Hold', 'setup', `${r1(P[1] - P[0])} s push`); set('Hold', 'peak', `${r1(P[2] - P[1])} s hold in the loop`);
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs)} gap ${gap.map((v) => v.toFixed(2))}`);
if (gap[0] < -0.8) { console.error('FAIL: hands pass through each other'); process.exitCode = 1; }
