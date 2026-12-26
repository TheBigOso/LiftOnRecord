// Standing Plate Presses:
// the shoulder version of the plate press. Standing tall, feet hip width (planted), a
// weight plate held flat-on in front of the chest with the hands on the rim at 3 and 9 o'clock. Press the plate up past
// the face to straight arms overhead (the plate just in front of the head), pause, and lower it back to the chest. The
// chest version presses straight forward (standing-plate-press). Bilateral. Built on b7-16 standBody; both arms solved
// onto the rim (constant grip width), the hands turning from thumbs-up at the chest to fingers-up overhead. Plate drawn by
// src/gear/b7-33-heavy.js (plateface).
const F = require('./families/b8-51');
const { H33, B7, L, r1 } = F;
const ID = 'standing-plate-presses';
const m = F.meta({
  id: ID, name: 'Standing Plate Presses', url: '',
  aliases: ['Standing plate overhead press', 'Plate shoulder press (standing)', 'Overhead plate press'],
  bodyPart: 'Shoulders', secondary: ['Upper Arms', 'Upper back', 'Core'], equipment: ['Weight plate'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder flexion and elbow extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  load: 'Use a plate you can press overhead without leaning back; the load is user-chosen.',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*', 'pecs*'], stabilizer: ['core', 'spinal_extensors*', 'glute_max*'] },
  notes: { ant_deltoid: 'Main shoulder flexor of the press.', lat_deltoid: 'Helps raise the arms overhead.', triceps: 'Straighten the elbows to lock out.', upper_traps: 'With serratus anterior, rotate the shoulder blades up overhead.',
    core: 'Keeps the ribs down so the low back does not arch under the plate.' },
  breathing: ['Exhale as you press up, inhale as you lower.', 'About 1.3 s up, 0.5 s pause, 1.6 s down'],
  rx: ['2-4', '8-15', '1-1-2-0', '2-3 times a week', 'Heavier plate, then a barbell or dumbbell overhead press. The load is user-chosen.'],
  phases: [['setup', 'Plate at the chest', 0, 0.7, 'natural', 0.25, 'Stand tall, plate flat-on at the chest, hands on the rim.'],
    ['press', 'Press overhead', 0.7, 2.0, 'exhale', 0.95, 'Press the plate up past the face to straight arms overhead.'],
    ['hold', 'Lockout', 2.0, 2.5, 'natural', 1, 'Pause with the arms by the ears, ribs down.'],
    ['lower', 'Lower', 2.5, 4.1, 'inhale', 0.5, 'Lower the plate back to the chest under control.'],
    ['reset', 'Reset', 4.1, 4.6, 'natural', 0.25, 'Reset tall; repeat.']],
  mistakes: [['Leaning back to press', 'Brace, squeeze the glutes and keep the ribs down.'], ['Plate drifting forward overhead', 'Finish with the plate over the shoulders, arms by the ears.'], ['Shrugging early', 'Keep the shoulders down until the arms pass the face.'], ['Bending the knees to drive', 'Keep the legs still; this is a strict press.']],
  kin: [['Press', 'From the chest to straight arms overhead (common coaching)', []], ['Shoulder elevation', 'About 160-170 degrees at lockout (clinical opinion)', []], ['Trunk', 'Upright, no lean back (Aspe 2014)', ['aspe2014']], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['aspe2014'],
  safety: { cautions: ['Shoulder pain overhead: stop below the painful range or press forward instead.'], modify: ['Limited overhead mobility: press to eye level.'], regressions: ['Lighter plate.', 'Seated plate press.'], progressions: ['Heavier plate.', 'Dumbbell or barbell overhead press.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 45, pitch: 10, label: '3/4' } }, planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
  guides: [{ id: 'platePath', kind: 'path', joint: 'wrist_r', from: 0.7, to: 2.0, label: 'Press path' }],
});
const S = B7.standBody({ half: 12, toe: 8 });
const P = F.plateArms({ D: 38, contacts: S.contacts, guess: [50, 158, -128, 20, 91, 0, 0] });
const PATH = [[31, -9, 'free'], [32, -1, 'free'], [32, 7, 'free'], [31, 15, 'free'], [30, 23, 'free'], [27, 31, 'free'], [22, 39, 'free'], [16, 46, 'free'], [11, 52, 'free'], [8, 55, 'free'], [6, 56, 'free']];
const body = (k) => S.body({ x: 0, y: 89.4, hinge: -k * 1.5, spine: -k * 1.5, neck: k * 4, prot: 4 });
const solved = []; [...PATH.keys()].reverse().forEach((i) => { const [f, u, tm] = PATH[i]; solved[i] = P.solve(body(i / (PATH.length - 1)), f, u, { mode: tm, sc: { protract: 4, elevate: r1(4 + 12 * Math.max(0, (u - 10) / 44)) } }); });
const N = PATH.length - 1, list = [[0, 'k0', solved[0]], [0.7, 'k0']];
for (let i = 1; i <= N; i++) list.push([0.7 + 1.3 * F.G.ease(i / N), `k${i}`, solved[i]]);
list.push([2.5, `k${N}`]); for (let i = N - 1; i >= 0; i--) list.push([2.5 + 1.6 * F.G.ease((N - i) / N), `k${i}`]); list.push([4.6, 'k0']);
const { poses, keyframes } = F.timeline(list);
H33.clampLimits(poses);
const ex = H33.assemble(m, { contacts: S.contacts, poses, keyframes, props: [P.prop()] });
const W1 = L.fk(poses[`k${N}`], S.contacts);
H33.kin(ex, {
  Press: ['Plate at the chest', `Plate centre ${r1(H33.plateFaceGeom(W1, { D: 38 }).f.c[1])} cm high overhead, elbows ${H33.deg(poses[`k${N}`].ch.elbow_r.flex)}`],
  'Shoulder elevation': [H33.deg(poses.k0.ch.shoulder_r.elev), H33.deg(poses[`k${N}`].ch.shoulder_r.elev)],
  Trunk: ['Upright', `${H33.deg(F.G.trunkLean(W1))} at lockout`],
  Tempo: ['0.7 s at the chest', '1.3 s up, 0.5 s lockout, 1.6 s down'],
});
F.done(ex, m, { probe: P.probe.fn, fails: () => { const f = P.probe.fails(); if (P.worst > 1) f.push(`hands off the rim ${P.worst}`); return f; } });
console.log('  plate', JSON.stringify(P.probe.summary()), 'worst', P.worst);
