// Standing Archer Alternate Arm Row:
// standing tall, feet hip width, both arms reaching straight forward at shoulder height, palms facing in.
// One arm rows back like drawing a bow (elbow high and back past the trunk, hand finishing by the front of the
// shoulder, shoulder blade squeezed back) while the other arm stays reaching forward and the upper back turns a little
// toward the rowing side; the arm returns and the other side rows. Alternating, body weight; both sides are animated
// (right row, then left row). Feet planted; arm keys in the trunk frame (b7-23.js armKey), asymmetric keys.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');

const m = F.meta({
  id: 'standing-archer-alternate-arm-row', name: 'Standing Archer Alternate Arm Row', aliases: ['Archer row (body weight)', 'Bow-and-arrow row', 'Standing alternating archer pull', 'Draw-the-bow row'],
  bodyPart: 'Upper back (rhomboids, middle trapezius) and rear shoulders', secondary: ['Thoracic rotation'],
  mechanics: 'Isolation (alternating bent-arm horizontal abduction with scapular retraction and slight thoracic rotation, standing)', plane: 'Transverse', laterality: 'Alternating (both sides animated)',
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*'], synergist: ['infraspinatus*', 'biceps*', 'obliques*'], stabilizer: ['core', 'upper_traps*'], lengthened: ['pec*'] },
  notes: { rhomboids_midtrap: 'Squeezes the rowing side shoulder blade back (Oyama 2010 retraction).', post_deltoid: 'Draws the elbow back at shoulder height.', infraspinatus: 'Steadies the rowing arm.', biceps: 'Bends the rowing elbow.', obliques: 'Turn the upper back a little toward the rowing arm.', core: 'Keeps the hips square while the upper back turns.', upper_traps: 'Should stay quiet: shoulders down.' },
  breathing: ['Breathe out as each arm draws back, in as it returns.', 'About 1 s draw, short hold, 1 s return'],
  rx: ['2-3', '8-10 each side', 'About 1 s draw, short hold, 1 s return', '3-4 times a week', 'Longer holds, then a light band anchored in front'],
  phases: [['setup', 'Arms forward', 0, 0.8, 'natural', 0.15, 'Stand tall, both arms straight forward at shoulder height, palms facing in.'],
    ['right', 'Right arm draws', 0.8, 2.8, 'exhale', 0.7, 'Draw the right elbow back like pulling a bow; the left arm stays reaching; turn the upper back a little to the right.'],
    ['left', 'Left arm draws', 2.8, 4.8, 'exhale', 0.7, 'Return, then draw the left elbow back the same way.'],
    ['reset', 'Reset', 4.8, 5.4, 'natural', 0.15, 'Both arms forward, then repeat.']],
  mistakes: [['Turning the hips', 'Keep the hips and feet facing forward; only the upper back turns a little.'], ['Elbow dropping', 'Keep the rowing elbow up near shoulder height.'], ['Reaching arm sagging', 'Keep the other arm long and level.'], ['Shrugging', 'Shoulders down.']],
  kin: [['Rowing arm', 'Elbow back past the trunk at about shoulder height, hand by the front of the shoulder (clinical opinion)'], ['Reaching arm', 'Straight forward at shoulder height (clinical opinion)'], ['Shoulder blade', 'Rowing side retracts about 15-20 degrees (Oyama 2010)', ['oyama2010']], ['Upper back rotation', 'A little rotation toward the rowing arm; hips square (clinical opinion)'], ['Tempo', 'About 1 s draw, short hold, 1 s return (clinical opinion)']],
  sources: ['oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Front-of-shoulder discomfort: draw the elbow back less far.'], modify: ['Smaller draw.', 'Both arms row together.'], regressions: ['Chest pull back.', 'Seated scapula adduction.'], progressions: ['Band standing single-arm row.', 'Band pull-apart.'] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.8, to: 1.6, label: 'Right elbow draws back' }], camera: 'threeQuarter',
  cameraOver: { threeQuarter: { yaw: 60, pitch: 18, label: '3/4' } },
});
const B = F.standing();
const reach = { up: [90, 88], fore: [90, 88], palm: [0, 0, -1], wPalm: 2, sc: { protract: 8, elevate: 2 }, guess: { plane: 88, elev: 90, axial: 0, flex: 5, pron: 90 } };
const draw = (f) => ({ up: [86, r1(88 - 108 * f)], fore: [90, r1(88 + 30 * f)], palm: [0, 0, -1], wPalm: 2, sc: { protract: r1(8 - 26 * f), elevate: 2 }, guess: { plane: r1(88 - 100 * f), elev: 88, axial: 0, flex: r1(5 + 125 * f), pron: 90 } });
const rot = (b, a) => { for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) b.ch[j] = { rot: r1(a * (j === 'spine_l5' ? 0.2 : 0.4)), flex: 0, latFlex: 0 }; };
const keys = {
  both: Object.assign({}, reach),
  r1: { r: draw(0.5), l: reach, body: (b) => rot(b, 5) }, r2: { r: draw(1), l: reach, body: (b) => rot(b, 10) }, r3: { r: draw(1.05), l: reach, body: (b) => rot(b, 11) },
  l1: { r: reach, l: draw(0.5), body: (b) => rot(b, -5) }, l2: { r: reach, l: draw(1), body: (b) => rot(b, -10) }, l3: { r: reach, l: draw(1.05), body: (b) => rot(b, -11) },
};
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, contacts: B.contacts, planted: B.planted, keys,
  seq: [[0, 'both'], [0.8, 'both'], [1.2, 'r1'], [1.6, 'r2'], [2.0, 'r3'], [2.4, 'r1'], [2.8, 'both'], [3.2, 'l1'], [3.6, 'l2'], [4.0, 'l3'], [4.4, 'l1'], [4.8, 'both'], [5.4, 'both']],
  measure: 'auto',
  probe: { elbowX: (W) => W.elbow_r.p[0] - W.shoulder_r.p[0], elbowH: (W) => W.elbow_r.p[1] - W.shoulder_r.p[1], handZ: (W) => W.wrist_r.p[2] },
});
const set = F.setKin(ex), W2 = L.fk(poses.r3, B.contacts), W0 = L.fk(poses.both, B.contacts);
const el = (W, s = 'r') => Math.round(180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p)));
set('Rowing arm', 'setup', 'Straight forward at shoulder height'); set('Rowing arm', 'peak', `Elbow ≈${el(W2)}° bent, ${r1(W2.shoulder_r.p[0] - W2.elbow_r.p[0])} cm behind the shoulder joint, ${r1(W2.shoulder_r.p[1] - W2.elbow_r.p[1])} cm below it`);
set('Reaching arm', 'setup', `Elbow ≈${el(W0, 'l')}°`); set('Reaching arm', 'peak', `Elbow ≈${el(W2, 'l')}°, still forward at shoulder height`);
set('Shoulder blade', 'setup', `Clavicle protraction ${poses.both.ch.sc_r.protract}°`); set('Shoulder blade', 'peak', `${poses.r3.ch.sc_r.protract}° on the rowing side (${r1(poses.both.ch.sc_r.protract - poses.r3.ch.sc_r.protract)}° of retraction)`);
set('Upper back rotation', 'setup', '0°'); set('Upper back rotation', 'peak', `≈${r1(poses.r3.ch.spine_l5.rot + poses.r3.ch.spine_t12.rot + poses.r3.ch.spine_t6.rot)}° toward the rowing arm (feet planted)`);
set('Tempo', 'setup', 'Arms forward 0.8 s'); set('Tempo', 'peak', 'Each side: 0.8 s draw, 0.4 s hold, 0.8 s return');
F.write(ex);
console.log('  ', JSON.stringify({ elbowX: rep.elbowX, elbowH: rep.elbowH, handZ: rep.handZ, floor: rep.floor, slide: rep.slide, jump: rep.jump, err: rep.err }));
