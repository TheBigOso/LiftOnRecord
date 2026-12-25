// Power Sled Rear Lunge Row:
// standing facing a loaded power sled about 1.6 m away (prop kind
// 'sled', type power_sled, held still) with a strap handle in each hand (two 'rings' props, style 'handle'; straps from the
// sled's front ring), arms long toward the sled. The left foot steps straight back into a reverse lunge (front right knee
// to about 90 degrees, back knee just above the floor) while both arms row the straps back, elbows close to the sides,
// until the hands reach the lower ribs at the bottom; the arms reach forward again as the athlete drives up and steps in.
// The legs and trunk are the authored cable reverse lunge (author-cable-reverse-lunge.js); the arms are solved per key onto
// a row path that follows the lunge depth. Authored with the right leg working (left steps back). Family b8-32.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const F = require('./families/b8-32');
const ID = 'power-sled-rear-lunge-row', BASE = 'cable-reverse-lunge';
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = F.meta({
  id: ID, name: 'Power Sled Rear Lunge Row', aliases: ['Sled strap reverse lunge to row', 'Power sled reverse lunge row', 'Sled rear lunge and row'],
  ref: F.gv(6716, 'power-sled-rear-lunge-row', 'Power Sled Rear Lunge Row', 'animated-gifs'),
  bodyPart: 'Back (lats and mid-back)', secondary: ['Thighs (quadriceps)', 'Hips (glutes)', 'Upper arms (biceps)'], equipment: ['Power sled', 'Two strap handles'],
  difficulty: 'Intermediate', mechanics: 'Compound (reverse lunge with a two-arm row)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['lats*', 'rhomboids_midtrap*', 'quads_r', 'glute_max_r'], synergist: ['biceps*', 'post_deltoid*', 'hamstrings_r', 'adductors_r', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors*', 'forearm_flexors*', 'quads_l'] },
  notes: { lats: 'Drive the elbows back to the sides.', rhomboids_midtrap: 'Draw the shoulder blades together at the bottom.', quads_r: 'Front leg: controls the lunge and drives back up.', glute_max_r: 'Front leg: extends the hip out of the lunge.', biceps: 'Bend the elbows.', post_deltoid: 'Help take the arms back.', hamstrings_r: 'Help extend the front hip.', adductors_r: 'Help extend the hip and steady the knee.', calves_r: 'Steady the front ankle.', glute_med_r: 'Keeps the front knee over the foot and the pelvis level.', core: 'Braces the trunk against the pull of the straps.', spinal_extensors: 'Keep the trunk tall.', forearm_flexors: 'Grip the strap handles.', quads_l: 'Back leg: lowers the knee under control.' },
  breathing: ['Breathe in as you step back and row, breathe out as you drive up and reach forward.', 'About 1.8 s down, short pause, 1.7 s up'],
  rx: ['2-4', '8-12 each leg', 'Controlled step, row on the way down', '1-2 times a week', 'Add reps, then load the sled'],
  phases: [
    ['setup', 'Stand tall, arms long', 'natural', 0.3, 'Stand facing the sled, straps taut, a handle in each hand, arms long toward the sled, feet hip width.'],
    ['step', 'Step back', 'inhale', 0.5, 'Step the left foot straight back onto its ball while the arms start to row.'],
    ['lower', 'Lower and row', 'inhale', 0.9, 'Lower until the front knee is about 90 degrees and the back knee is just above the floor, rowing the handles to the lower ribs.'],
    ['rise', 'Drive up, reach and step in', 'exhale', 0.8, 'Drive through the front heel, let the arms reach forward again, and step the left foot back in.'],
    ['reset', 'Stand, reset', 'natural', 0.3, 'Stand tall with the straps taut, then repeat.'],
  ],
  mistakes: [['Leaning forward over the front knee', 'Keep the trunk tall as you row.'], ['Front knee caving in', 'Keep the knee over the middle of the foot.'], ['Shrugging the row', 'Draw the shoulder blades back and down.'], ['Rowing late', 'Time the row so the hands reach the ribs at the bottom of the lunge.']],
  kin: [['Step length (ankle centres)', 'About 75-85 cm for an adult of this height (clinical opinion); Park 2016 compared forward, reverse and walking lunges', ['park2016']], ['Front knee flexion', 'About 90 degrees at the bottom (Hoogenboom 2024)', ['hoogenboom2024']], ['Back knee', 'Just above the floor at the bottom (clinical opinion)'], ['Trunk inclination', 'Near upright (clinical opinion)'], ['Row', 'From the arms long toward the sled to the hands at the lower ribs, elbows close to the sides (clinical opinion)'], ['Tempo', 'Controlled step, lower and drive (clinical opinion)']],
  sources: ['park2016', 'hoogenboom2024'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Knee pain: shorten the lunge depth.', 'Use a sled heavy enough not to slide toward you, or step back between reps to take up the slack.'], modify: ['Shallower lunge.'], regressions: ['Reverse lunge without the row.', 'Standing sled strap row.'], progressions: ['Heavier sled.', 'Pause 1 s at the bottom.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: -40, pitch: 14, label: '3/4' } }, planted: ['leg_r', 'ball_l', 'leg_l'], still: ['ankle_r', 'toe_r'], measure: 'kneeFlexion',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.0, to: 2.6, label: 'Row as you lower' }],
}, BASE);
const base = require(`../src/exercises/${BASE}.json`), contacts = base.contacts;
const rowF = (t) => { const s = (u) => u * u * (3 - 2 * u); if (t <= 1.0) return 0; if (t <= 2.6) return s((t - 1.0) / 1.6); if (t <= 2.9) return 1; if (t <= 4.0) return s(1 - (t - 2.9) / 1.1); return 0; };
const W00 = L.fk(base.poses.stand, contacts), S00 = W00.shoulder_r.p;
const reach = [ENV('RX', 48), ENV('RY', -30), 6], fin = [ENV('FX', 2), ENV('FY', -40), 4];
const poses = {}, keyframes = []; let worst = 0, g = null;
base.keyframes.forEach((k, i) => {
  const p = clone(base.poses[k.pose]), f = rowF(k.t), W = L.fk(p, contacts), S = W.shoulder_r.p;
  const G = V.add(S, V.lerp(reach, fin, f));
  const E = V.add(S, V.lerp([18, -22, 8], [-14, -20, 8], f));
  const q = C.armR(p, contacts, { grip: G, axis: [0, 1, 0], palm: [0, 0, -1], elbow: E, wElbow: 0.5, guess: g || { plane: 80, elev: 50, axial: 0, pron: 90, flex: 20 }, wGrip: 4 });
  worst = Math.max(worst, q.__err.grip); g = C.guessOf(q); C.mirrorArm(q);
  const nm = `k${i}`; poses[nm] = q; keyframes.push({ t: k.t, pose: nm });
});
const ex = F.attach(clone(base), meta); ex.poses = poses; ex.keyframes = keyframes;
const PS = F.powerSled(S00[0] + ENV('SLED', 165), { ringY: 50, y: 55 });
ex.props = PS.props;
F.kinFrom(ex, base);
const rep = F.check(ID, ex, { extraLines: PS.lines });
const set = H.setKin(ex), Wb = L.fk(poses[`k${base.keyframes.findIndex((k) => k.pose === 'bottom')}`], contacts);
set('Row', 'setup', `Hands ${r1(reach[0])} cm ahead of the shoulders, arms long`); set('Row', 'peak', `Hands at the lower ribs, elbow ${F.d(C.elbowAng(Wb))}`);
F.setMeasure(ex, 'kneeFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  worst grip ${worst.toFixed(2)}\n  ${JSON.stringify(rep)}`);
