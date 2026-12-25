// Pulsing Prayer Push: standing tall,
// feet hip width (planted leg contacts), palms pressed together in front of the chest, fingers up, elbows out. The hands
// push forward to about 80% of arm length, then pulse out and back in short quick pushes (four pulses) without easing the
// squeeze, and return to the chest. Bilateral and symmetric: right arm solved, left copied (family b7-25.js prayerKeys).
const L = require('./lib');
const { r1 } = L;
const S = require('./families/b7-25');

const ID = 'pulsing-prayer-push';
const meta = S.spec({
  id: ID, name: 'Pulsing Prayer Push', url: '',
  aliases: ['Prayer push pulses', 'Pulsing palm press', 'Standing palm squeeze pulses'], secondary: ['Shoulders', 'Upper Arms'],
  mechanics: 'Compound (palm squeeze with short shoulder flexion and elbow extension pulses)',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'triceps*'], stabilizer: ['serratus*', 'core', 'forearm_flexors*'] },
  notes: { pec: 'Main target: the palm squeeze is horizontal adduction held throughout the pulses.', ant_deltoid: 'Holds the arms up in front and drives the pulses.', triceps: 'Straightens the elbows on each pulse.', serratus: 'Lets the shoulder blades follow each pulse.', core: 'Holds the trunk still.', forearm_flexors: 'Keep the hands firm against each other.' },
  breathing: ['Breathe out through the pulses in short breaths; breathe in as the hands come back to the chest.', 'About 0.8 s per pulse'],
  rx: ['2-3', '10-20 pulses', 'Quick pulses, controlled return', '3-5 times a week', 'More pulses, then a plate squeeze press'],
  phases: [
    ['setup', 'Palms together at the chest', 0, 0.8, 'natural', 0.3, 'Stand tall, palms pressed together in front of the chest, fingers up, elbows out.'],
    ['push', 'Push the hands out', 0.8, 2.0, 'exhale', 0.7, 'Squeeze hard and push the hands most of the way forward.'],
    ['pulse', 'Pulse', 2.0, 5.2, 'exhale', 0.9, 'Pulse the hands out and back a few cm at a time; keep squeezing.'],
    ['return', 'Back to the chest', 5.2, 6.4, 'inhale', 0.5, 'Draw the hands back to the chest, still squeezing.'],
    ['reset', 'Reset', 6.4, 7.0, 'natural', 0.3, 'Reset the posture and go again.'],
  ],
  mistakes: [['Big sloppy pulses', 'Keep each pulse short and controlled.'], ['Shrugging', 'Keep the shoulders down.'], ['Losing the squeeze', 'Press the palms together for the whole set.'], ['Rocking the trunk', 'Brace and let only the arms move.']],
  kin: [['Palm squeeze', 'Palms pressed together throughout (clinical opinion)'], ['Pulse range', 'Short pulses near arm length (clinical opinion)'], ['Elbow flexion', 'Well bent at the chest, nearly straight at the end of each pulse (clinical opinion)']],
  safety: { modify: ['Wrist discomfort: point the fingers forward.'], regressions: ['Slow prayer push without pulses.'], progressions: ['More pulses.', 'Squeeze a plate or dumbbell.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 2.0, to: 5.2, label: 'Short pulses' }],
});

const { base, contacts } = S.standBase();
const P = S.prayerKeys(base, contacts);
const keys = { chest: P.key(0), o1: P.key(0.3), o2: P.key(0.6), in: P.key(0.8), out: P.key(1) };
const { poses, errs } = S.solveKeys(base, keys, contacts);
const ph = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration;
const frames = [[0, 'chest'], [ph[0], 'chest'], [ph[0] + (ph[1] - ph[0]) * 0.35, 'o1'], [ph[0] + (ph[1] - ph[0]) * 0.7, 'o2'], [ph[1], 'in']];
for (let i = 0; i < 4; i++) { const t = ph[1] + 0.8 * i; frames.push([t + 0.4, 'out'], [t + 0.8, 'in']); }
frames.push([ph[3] - 0.8, 'o2'], [ph[3] - 0.4, 'o1'], [ph[3], 'chest'], [D, 'chest']);
let gap = [99, -99];
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(frames), { probe: (W) => { const g = S.handGap(W); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; } });
const Wc = L.fk(poses.chest, contacts), Wi = L.fk(poses.in, contacts), Wo = L.fk(poses.out, contacts), set = require('./families/hips').setKin(ex);
set('Palm squeeze', 'setup', `Palms together at the chest (hand gap ${gap[0].toFixed(1)} to ${gap[1].toFixed(1)} cm)`); set('Palm squeeze', 'peak', 'Unchanged through the pulses');
set('Pulse range', 'setup', `Hands ${r1(Wi.wrist_r.p[0] - Wi.shoulder_r.p[0])} cm in front of the shoulders`); set('Pulse range', 'peak', `Out to ${r1(Wo.wrist_r.p[0] - Wo.shoulder_r.p[0])} cm, four pulses of 0.8 s`);
set('Elbow flexion', 'setup', `≈${Math.round(L.R.measures(Wc).elbowR)}° at the chest`); set('Elbow flexion', 'peak', `≈${Math.round(L.R.measures(Wo).elbowR)}° at the end of a pulse`);
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs)} gap ${gap.map((v) => v.toFixed(2))}`);
if (gap[0] < -0.8) { console.error('FAIL: hands pass through each other'); process.exitCode = 1; }
