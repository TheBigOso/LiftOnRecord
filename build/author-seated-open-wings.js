// Seated Open Wings: sitting
// tall on the end of a flat bench, feet flat, hands resting behind the head with the fingertips at the back of the head.
// From the elbows pointing forward beside the face (wings closed), the elbows open wide and back
// (wings open) as the shoulder blades squeeze together and the chest lifts; hold, close again. Bilateral, body weight.
// Feet planted; the wrists stay on fixed points behind the head while the elbows swing (b7-23.js armKey, wristAt).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');

const m = F.meta({
  id: 'seated-open-wings', name: 'Seated Open Wings', aliases: ['Seated elbow opener', 'Seated chicken wings', 'Hands-behind-head elbow open', 'Seated wing squeeze'],
  bodyPart: 'Upper back (rhomboids, middle trapezius) and rear shoulders', secondary: ['Chest (stretched)'], equipment: ['Body weight', 'Bench or chair'],
  mechanics: 'Isolation (horizontal abduction with scapular retraction, hands behind the head, seated)', plane: 'Transverse', laterality: 'Bilateral',
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*'], synergist: ['infraspinatus*', 'lat_deltoid*'], stabilizer: ['spinal_extensors*', 'upper_traps*'], lengthened: ['pec*', 'ant_deltoid*'] },
  notes: { rhomboids_midtrap: 'Squeeze the shoulder blades together as the elbows open (Oyama 2010 retraction).', post_deltoid: 'Swings the raised elbows back.', infraspinatus: 'Holds the externally rotated arm.', lat_deltoid: 'Keeps the elbows up.', spinal_extensors: 'Lift the chest tall as the wings open.', upper_traps: 'Should stay quiet: shoulders down.', pec: 'Stretched as the elbows open.' },
  breathing: ['Breathe in as the wings open, out as they close.', 'About 1 s open, 2 s hold, 1 s close'],
  rx: ['2-3', '10-12', 'About 1 s open, 2 s hold, 1 s close', 'Daily to 4 times a week', 'Longer holds, then the prone W raise'],
  phases: [['setup', 'Wings closed', 0, 1, 'natural', 0.15, 'Sit tall, fingertips behind the head, elbows pointing forward.'],
    ['open', 'Open the wings', 1, 2, 'inhale', 0.7, 'Open the elbows wide and back, squeeze the shoulder blades, lift the chest.'],
    ['hold', 'Hold', 2, 4, 'natural', 0.75, 'Hold, elbows back, chin level.'],
    ['close', 'Close', 4, 5, 'exhale', 0.15, 'Bring the elbows forward again.'],
    ['reset', 'Reset', 5, 5.6, 'natural', 0.15, 'Stay tall, then repeat.']],
  mistakes: [['Pulling on the head', 'Fingertips rest lightly; never pull the head forward.'], ['Arching the lower back', 'Lift the chest, keep the ribs down.'], ['Shrugging', 'Shoulders down.'], ['Chin poking forward', 'Push the head gently back into the hands.']],
  kin: [['Elbow travel', 'From in front of the face to out wide and back (clinical opinion)'], ['Shoulder blade retraction', 'About 15-20 degrees of clavicle retraction (Oyama 2010)', ['oyama2010']], ['Hands', 'Fingertips stay on the back of the head (clinical opinion)'], ['Trunk', 'Upright on the seat (clinical opinion)'], ['Tempo', 'About 1 s open, 2 s hold, 1 s close (clinical opinion)']],
  sources: ['oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Never pull the head forward with the hands.', 'Tingling in the hands: lower the hands to the ears.'], modify: ['Hands on the ears or the shoulders.', 'Smaller range.'], regressions: ['Seated scapula adduction.'], progressions: ['Seated back press.', 'Floor T raise.'] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 1, to: 2, label: 'Elbows open wide' }], camera: 'threeQuarter', measure: 'hipFlexion',
  cameraOver: { threeQuarter: { yaw: 45, pitch: 18, label: '3/4' } },
});
const B = F.seated();
const WA = [-4, 0, 13];
const G = { plane: 40, elev: 145, axial: -95, flex: 125, pron: 0 };
const k = (pl, f) => ({ up: [100, pl], wristAt: WA, wElbow: 0.3, palm: [-0.3, 0, -1], wPalm: 1, sc: { protract: r1(8 - 26 * f), elevate: 4 }, guess: G });
const keys = { closed: k(80, 0), m1: k(48, 0.35), m2: k(14, 0.7), open: k(-20, 1), openH: k(-22, 1.05) };
const spine = (b, n) => { const f = { closed: 0, m1: 0.35, m2: 0.7, open: 1, openH: 1.05 }[n]; b.ch.spine_t6 = { rot: 0, flex: r1(1 - 4 * f), latFlex: 0 }; b.ch.spine_t12 = { rot: 0, flex: r1(-2 * f), latFlex: 0 }; };
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, contacts: B.contacts, planted: B.planted, props: B.props, keys, body: spine,
  seq: [[0, 'closed'], [1, 'closed'], [1.35, 'm1'], [1.7, 'm2'], [2, 'open'], [4, 'openH'], [4.35, 'm2'], [4.7, 'm1'], [5, 'closed'], [5.6, 'closed']],
  probe: { elbowX: (W) => W.elbow_r.p[0] - W.shoulder_r.p[0], elbowZ: (W) => W.elbow_r.p[2], wristHead: (W) => V.len(V.sub(W.wrist_r.p, W.head_c1.p)) }, measure: { name: 'hipFlexion', min: 0, max: 0 },
});
const hip = poses.closed.ch.hip_r.flex; ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hip - 4), max: Math.ceil(hip + 4) };
const set = F.setKin(ex), W0 = L.fk(poses.closed, B.contacts), W1 = L.fk(poses.openH, B.contacts);
set('Elbow travel', 'setup', `Elbows ${r1(W0.elbow_r.p[0] - W0.shoulder_r.p[0])} cm in front of the shoulder joints, ${r1(2 * W0.elbow_r.p[2])} cm apart`); set('Elbow travel', 'peak', `${r1(W1.shoulder_r.p[0] - W1.elbow_r.p[0])} cm behind them, ${r1(2 * W1.elbow_r.p[2])} cm apart`);
set('Shoulder blade retraction', 'setup', `Clavicle protraction ${poses.closed.ch.sc_r.protract}°`); set('Shoulder blade retraction', 'peak', `${poses.openH.ch.sc_r.protract}° (${r1(poses.closed.ch.sc_r.protract - poses.openH.ch.sc_r.protract)}° of retraction)`);
set('Hands', 'setup', 'Wrists behind the head'); set('Hands', 'peak', `Wrist-to-head distance ${rep.wristHead[0]}-${rep.wristHead[1]} cm through the rep`);
set('Trunk', 'setup', `Upright on the bench (hip ${Math.round(hip)}°)`); set('Trunk', 'peak', `Upper back extends ${Math.abs(poses.openH.ch.spine_t6.flex + poses.openH.ch.spine_t12.flex)}° as the chest lifts`);
set('Tempo', 'setup', 'Wings closed 1 s'); set('Tempo', 'peak', '1 s open, 2 s hold, 1 s close');
F.write(ex);
console.log('  ', JSON.stringify({ elbowX: rep.elbowX, elbowZ: rep.elbowZ, wristHead: rep.wristHead, floor: rep.floor, slide: rep.slide, jump: rep.jump, err: rep.err }));
