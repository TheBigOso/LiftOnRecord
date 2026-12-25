// Standing Plate Press:
// standing tall, feet hip width (planted), knees soft, a weight plate held flat-on in front
// of the chest with the hands on the rim at 3 and 9 o'clock, squeezing it. Press the plate straight forward at chest
// height until the elbows are straight, squeezing the hands together, pause, and bring it back to the chest. The chest
// version of the plate press (the shoulder version presses overhead: standing-plate-presses). Bilateral. Built on b7-16
// standBody; both arms solved onto the rim (constant grip width). Plate drawn by src/gear/b7-33-heavy.js (plateface).
const F = require('./families/b8-51');
const { H33, B7, L, r1 } = F;
const ID = 'standing-plate-press';
const m = F.meta({
  id: ID, name: 'Standing Plate Press', url: '',
  aliases: ['Standing plate front press', 'Plate chest press (standing)', 'Standing plate squeeze press'],
  bodyPart: 'Chest', secondary: ['Shoulders', 'Upper Arms'], equipment: ['Weight plate'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder flexion and elbow extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  load: 'Use a plate you can hold out at arm length without the low back arching; the load is user-chosen.',
  muscles: { target: ['pecs*', 'ant_deltoid*'], synergist: ['triceps*', 'serratus*', 'biceps*'], stabilizer: ['core', 'spinal_extensors*', 'upper_traps*'] },
  notes: { pecs: 'Squeezing the plate between the hands keeps the chest working as the arms move forward (clinical opinion).', ant_deltoid: 'Holds the arms up in front against the plate; the lever is longest at full reach.',
    triceps: 'Straighten the elbows into the press.', serratus: 'Reach the shoulder blades forward at the end.', core: 'Resists the forward pull of the plate at arm length.' },
  breathing: ['Exhale as you press out, inhale as you bring the plate back.', 'About 1.2 s out, 0.5 s pause, 1.5 s in'],
  rx: ['2-4', '10-15', '1-1-2-0', '2-3 times a week', 'Heavier plate or a longer pause at full reach. The load is user-chosen.'],
  phases: [['setup', 'Plate at the chest', 0, 0.7, 'natural', 0.25, 'Stand tall, plate flat-on at the chest, hands on the rim squeezing it.'],
    ['press', 'Press forward', 0.7, 1.9, 'exhale', 0.9, 'Press the plate straight out at chest height until the elbows are straight.'],
    ['hold', 'Squeeze', 1.9, 2.4, 'natural', 1, 'Pause and squeeze the plate, shoulders down.'],
    ['return', 'Back to the chest', 2.4, 3.9, 'inhale', 0.5, 'Bring the plate back to the chest under control.'],
    ['reset', 'Reset', 3.9, 4.4, 'natural', 0.25, 'Reset tall; repeat.']],
  mistakes: [['Leaning back', 'Brace and stay stacked over the feet.'], ['Plate drifting down', 'Press straight out at chest height.'], ['Shoulders shrugging', 'Keep the shoulders down as you reach.'], ['Locking the knees', 'Keep the knees soft.']],
  kin: [['Press', 'Plate pressed straight out at chest height (common coaching)', []], ['Elbows', 'Bent at the chest, straight at full reach (common coaching)', []], ['Trunk', 'Upright, stacked over the feet (clinical opinion)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['welsch2005'],
  safety: { cautions: ['Low-back pain: lighter plate, keep it closer to the body.'], modify: ['Shoulder pain: shorten the reach.'], regressions: ['Lighter plate.'], progressions: ['Heavier plate.', 'Add a pause at full reach.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 45, pitch: 14, label: '3/4' } }, planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
  guides: [{ id: 'platePath', kind: 'path', joint: 'wrist_r', from: 0.7, to: 1.9, label: 'Press path' }],
});
const S = B7.standBody({ half: 12, toe: 8 });
const P = F.plateArms({ D: 38, contacts: S.contacts, guess: [78, 75, -92, 20, 88, 0, 0] });
const body = (k) => S.body({ x: 0, y: 89.4, hinge: 1 + k * 1.5, spine: 0, neck: 0, prot: 4 + k * 12 });
const at = (k) => P.solve(body(k), 31 + k * 25, -9 + k * 0, { sc: { protract: r1(4 + k * 12), elevate: 4 } });
const ks = [0, 0.08, 0.17, 0.27, 0.38, 0.5, 0.62, 0.74, 0.85, 0.94, 1], solved = {};
[...ks].reverse().forEach((k, i) => { solved[ks.length - 1 - i] = at(k); });   // from full reach back to the chest: one arm branch
const list = [[0, 'k0', solved[0]], [0.7, 'k0']];
ks.slice(1).forEach((k, i) => list.push([0.7 + 1.2 * F.G.ease((i + 1) / (ks.length - 1)), `k${i + 1}`, solved[i + 1]]));
const N = ks.length - 1; list.push([2.4, `k${N}`]); ks.slice(0, -1).reverse().forEach((k, i) => list.push([2.4 + 1.5 * F.G.ease((i + 1) / N), `k${N - 1 - i}`])); list.push([4.4, 'k0']);
const { poses, keyframes } = F.timeline(list);
H33.clampLimits(poses);
const ex = H33.assemble(m, { contacts: S.contacts, poses, keyframes, props: [P.prop()] });
const W0 = L.fk(poses.k0, S.contacts), W1 = L.fk(poses.k10, S.contacts);
H33.kin(ex, {
  Press: [`Plate centre ${r1(H33.plateFaceGeom(W0, { D: 38 }).f.c[0])} cm in front of the ankles`, `${r1(H33.plateFaceGeom(W1, { D: 38 }).f.c[0])} cm in front, ${r1(H33.plateFaceGeom(W1, { D: 38 }).f.c[1])} cm high`],
  Elbows: [H33.deg(poses.k0.ch.elbow_r.flex), H33.deg(poses.k10.ch.elbow_r.flex)],
  Trunk: [H33.deg(F.G.trunkLean(W0)), H33.deg(F.G.trunkLean(W1))],
  Tempo: ['0.7 s at the chest', '1.2 s out, 0.5 s squeeze, 1.5 s back'],
});
F.done(ex, m, { probe: P.probe.fn, fails: () => { const f = P.probe.fails(); if (P.worst > 1) f.push(`hands off the rim ${P.worst}`); return f; } });
console.log('  plate', JSON.stringify(P.probe.summary()), 'worst', P.worst);
