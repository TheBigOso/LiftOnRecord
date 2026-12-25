// Machine Overhand Triceps Dip:
// seated dip machine (prop kind 'lever_machine', chest_press preset
// re-fitted as in author-lever-triceps-dip-plate-loaded.js: iso-lateral arms pivoting low in front, plates on the horns),
// back on the pad, feet flat. Unlike the neutral-grip version the handles run straight across (side to side) and are held
// overhand, palms down, just in front of the hips. From the arms straight the handles rise on the lever arc until the elbows
// bend to about 90 degrees (pointing back), then the athlete presses them back down to straight. Bilateral, right arm
// solved on the arc and mirrored. Family build/families/gear-g3m.js (arcPress); meta from build/families/b8-32.js.
const L = require('./lib');
const { V, r1 } = L;
const G3 = require('./families/gear-g3m');
const F = require('./families/b8-32');
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = F.meta({
  id: 'lever-overhand-triceps-dip', name: 'Machine Overhand Triceps Dip', aliases: ['Seated dip machine, overhand grip', 'Machine triceps dip (pronated grip)', 'Overhand-grip seated dip'],
  ref: F.gv(2088, 'lever-overhand-triceps-dip', 'Machine Overhand Triceps Dip', 'animated-gifs'),
  bodyPart: 'Upper arms (triceps)', secondary: ['Chest (lower)', 'Shoulders (front deltoid)'], equipment: ['Seated dip machine (lever arms with straight cross handles)'],
  difficulty: 'Beginner', mechanics: 'Compound (elbow extension with shoulder extension, seated)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['triceps*'], synergist: ['pec*', 'ant_deltoid*'], stabilizer: ['lats*', 'core', 'forearm_flexors*', 'forearm_extensors*'], lengthened: ['pec*'] },
  notes: { triceps: 'Prime mover: straightens the elbows against the lever (Boehler 2011 for dips).', pec: 'Lower chest helps press the arms down.', ant_deltoid: 'Helps control the shoulder in extension.', lats: 'Help draw the arms down and steady the shoulders.', core: 'Keeps the back on the pad.', forearm_flexors: 'Hold the overhand grip.', forearm_extensors: 'Keep the wrists firm over the handles.' },
  breathing: ['Breathe in as the handles rise, breathe out as you press down.', 'About 2 s up, short pause, 1.3 s press'],
  rx: ['2-4', '8-12', '2-0.3-1.3-0.5 (up-pause-press-lockout, seconds)', '1-2 times a week', 'Add reps, then one plate per side'],
  phases: [
    ['setup', 'Arms straight', 'natural', 0.4, 'Sit with the back on the pad, feet flat; grip the cross handles overhand just in front of the hips, arms straight, shoulders down.'],
    ['lower', 'Handles up, elbows bend', 'inhale', 0.55, 'Breathe in and let the handles rise until the elbows bend to about 90 degrees, pointing back.'],
    ['bottom', 'Pause, elbows bent', 'hold', 0.65, 'Brief pause without letting the shoulders roll forward.'],
    ['press', 'Press down', 'exhale', 1, 'Breathe out and press the handles down until the arms are straight.'],
    ['reset', 'Lockout', 'natural', 0.5, 'Hold the straight-arm position, shoulders down, then repeat.'],
  ],
  mistakes: [['Shoulders rolling forward at the top', 'Stop at about 90 degrees of elbow bend; keep the chest up.'], ['Wrists bent back hard', 'Stack the wrists over the handles.'], ['Back leaving the pad', 'Keep the back on the pad; lighten the load.'], ['Flaring the elbows out', 'Keep the elbows pointing back.']],
  kin: [['Elbow flexion', 'From straight at the bottom to about 90 degrees at the top of the arc (clinical opinion)'], ['Shoulder extension', 'The upper arms move from beside the trunk to behind it as the handles rise (clinical opinion)'], ['Grip', 'Overhand (pronated) on straight cross handles (clinical opinion)'], ['Lever', 'The handles ride the lever arc beside the trunk (clinical opinion)'], ['Dips', 'Dips load the triceps heavily and the shoulder through extension (Boehler 2011; McKenzie 2022)', ['boehler2011', 'mckenzie2022']], ['Tempo', 'Controlled, about 2 s up and 1-1.5 s press (clinical opinion)']],
  sources: ['boehler2011', 'mckenzie2022'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Front-of-shoulder pain: shorten the range at the top.'], modify: ['Smaller range (elbows to about 70 degrees).'], regressions: ['Lighter load.', 'Bench dip with the feet close.'], progressions: ['Heavier load.', 'Parallel-bar dip.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'hipFlexion',
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [85, 100], label: 'About 90 degrees at the top' }],
}, 'lever-triceps-dip-plate-loaded');

const R = G3.arcPress(meta, {
  type: 'chest_press', seq: true, NK: 10, ease: (f) => f, params: { load: 'plates', stack: null, endRot: [0, 0, 0], back: { angle: 6 } },
  arc: (W0, S) => ({ G0: [r1(S[0] + ENV('X0', 22)), r1(S[1] - ENV('Y0', 24)), r1(S[2] + 2)], G1: [r1(S[0] + ENV('X1', 9)), r1(S[1] - 50), r1(S[2] + 2)], radius: 70, side: -1 }),
  palm: () => V.norm([ENV('PX', 0.25), -1, 0]), wPalm: 1.5, g0: { plane: -40, elev: 35, axial: 30, pron: 170, flex: 95 }, g1: { plane: 0, elev: 8, axial: 0, pron: 170, flex: 8 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([-0.45, -0.88, 0.12]), L.UA)),
  elbow1: (W0, S) => V.add(S, V.scale(V.norm([0, -1, 0.1]), L.UA)),
  partSkip: { seat: /^(hand|thumb|forearm)_/, back: /^(hand|thumb|forearm|upperarm|biceps|triceps|elbow)_/ },
});
G3.kinPress(R, { grip: 'Overhand (palms down) on cross handles', top: 'with the arms straight', bottom: 'at the top of the arc', rows: { 'Shoulder extension': ['Upper arms beside the trunk', `Elbows ${r1(R.S[0] - R.Wb.elbow_r.p[0])} cm behind the shoulders`] }, tempo: ['Pause 0.5 s with the arms straight', '2 s up, 0.3 s pause, 1.3 s press'] });
F.setMeasure(R.ex, 'hipFlexion');
console.log(G3.summary('Machine Overhand Triceps Dip', R));
console.log('  wrist top', JSON.stringify(R.poses.top.ch.wrist_r), 'bottom', JSON.stringify(R.poses.bottom.ch.wrist_r));
