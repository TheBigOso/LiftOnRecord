// Seated Overhead Reach Press:
// sitting tall on the end of a flat bench, feet flat, arms in a goalpost (upper arms out at shoulder height, elbows bent
// 90 degrees, palms forward). The arms press up and reach overhead into a Y until the elbows are nearly straight (the
// shoulder blades rotate up), then pull back down to the goalpost, drawing the shoulder blades down and back. Body
// weight, bilateral (a no-wall wall slide). Feet planted; arm keys in the trunk frame (b7-23.js armKey).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');

const m = F.meta({
  id: 'seated-overhead-reach-press', name: 'Seated Overhead Reach Press', aliases: ['Seated W to Y press', 'Seated goalpost overhead reach', 'Seated no-wall wall slide', 'Seated body-weight overhead press'],
  bodyPart: 'Shoulders and upper back (trapezius, serratus anterior)', secondary: ['Rotator cuff'], equipment: ['Body weight', 'Bench or chair'],
  mechanics: 'Isolation (shoulder abduction-flexion with scapular upward rotation, seated)', plane: 'Frontal', laterality: 'Bilateral',
  muscles: { target: ['lat_deltoid*', 'serratus*', 'rhomboids_midtrap*'], synergist: ['ant_deltoid*', 'upper_traps*', 'infraspinatus*', 'triceps*'], stabilizer: ['spinal_extensors*', 'core'], lengthened: ['lats*', 'pec*'] },
  notes: { lat_deltoid: 'Presses the arms up into the Y.', serratus: 'Rotates the shoulder blades up under the overhead arms.', rhomboids_midtrap: 'Lower and middle trapezius draw the shoulder blades down and back on the way down.', ant_deltoid: 'Helps lift the arms overhead.', upper_traps: 'Part of upward rotation at the top; quiet at the bottom.', infraspinatus: 'Keeps the arms turned out (palms forward).', triceps: 'Straighten the elbows at the top.', spinal_extensors: 'Keep the trunk tall.', core: 'Keeps the ribs down as the arms go up.' },
  breathing: ['Breathe out as the arms press up, in as they come down.', 'About 1.5 s up, short reach, 1.5 s down'],
  rx: ['2-3', '10-12', 'About 1.5 s up, short reach, 1.5 s down', 'Daily to 4 times a week', 'Light dumbbells, then the standing wall slide'],
  phases: [['setup', 'Goalpost', 0, 1, 'natural', 0.2, 'Sit tall, upper arms out at shoulder height, elbows bent 90 degrees, palms forward.'],
    ['press', 'Press and reach', 1, 2.5, 'exhale', 0.65, 'Press the arms up and reach overhead into a Y, ribs down.'],
    ['top', 'Reach', 2.5, 3, 'natural', 0.7, 'Reach tall without shrugging into the ears.'],
    ['lower', 'Pull down', 3, 4.5, 'inhale', 0.5, 'Pull the elbows back down to the goalpost, shoulder blades down and back.'],
    ['reset', 'Reset', 4.5, 5.1, 'natural', 0.2, 'Stay tall, then repeat.']],
  mistakes: [['Ribs flaring and back arching', 'Keep the ribs down; reach only as high as you can without arching.'], ['Arms drifting forward', 'Keep the arms in line with the ears in the Y.'], ['Shrugging at the bottom', 'Draw the shoulder blades down as the elbows return.'], ['Rushing', 'Smooth and even both ways.']],
  kin: [['Arm path', 'From a goalpost (elbows about 90 degrees at shoulder height) up to a Y with nearly straight elbows (clinical opinion)'], ['Shoulder blades', 'Upward rotation overhead, down and back at the bottom (Ekstrom 2003 on overhead work for the serratus and trapezius)', ['ekstrom2003']], ['Elbow extension', 'Nearly straight at the top (clinical opinion)'], ['Trunk', 'Upright on the seat (clinical opinion)'], ['Tempo', 'About 1.5 s each way (clinical opinion)']],
  sources: ['ekstrom2003'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Pinching overhead: stop the arms lower.'], modify: ['Smaller range.', 'One arm at a time.'], regressions: ['Seated back press.'], progressions: ['Seated dumbbell shoulder press.', 'Standing wall slide.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1, to: 2.5, label: 'Arms press up into a Y' }], camera: 'front', measure: 'hipFlexion',
});
const B = F.seated();
const SC = (f) => ({ protract: r1(-4 + 8 * f), elevate: r1(-2 + 20 * f) });
const k = (u, fo, f) => ({ up: [u, 10], fore: [fo, 10], palm: [1, 0, 0], wPalm: 2, sc: SC(f), guess: { plane: 10, elev: u, axial: -80, flex: Math.max(5, fo - u), pron: 90 } });
const keys = { w: k(88, 178, 0), m1: k(112, 172, 0.4), m2: k(135, 166, 0.75), y: k(152, 162, 1), yH: k(155, 162, 1.05) };
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, contacts: B.contacts, planted: B.planted, props: B.props, keys,
  seq: [[0, 'w'], [1, 'w'], [1.5, 'm1'], [2, 'm2'], [2.5, 'y'], [3, 'yH'], [3.5, 'm2'], [4, 'm1'], [4.5, 'w'], [5.1, 'w']],
  probe: { elbow: (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)), handH: (W) => W.wrist_r.p[1] - W.shoulder_r.p[1] }, measure: { name: 'hipFlexion', min: 0, max: 0 },
});
const hip = poses.w.ch.hip_r.flex; ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hip - 4), max: Math.ceil(hip + 4) };
const set = F.setKin(ex);
set('Arm path', 'setup', `Goalpost: elbows ≈${Math.round(rep.elbow[1])}°, shoulder elevation ${Math.round(poses.w.ch.shoulder_r.elev)}°`); set('Arm path', 'peak', `Y: shoulder elevation ${Math.round(poses.yH.ch.shoulder_r.elev)}°, hands ${r1(rep.handH[1])} cm above the shoulder joints`);
set('Shoulder blades', 'setup', `Clavicle elevation ${poses.w.ch.sc_r.elevate}°, protraction ${poses.w.ch.sc_r.protract}°`); set('Shoulder blades', 'peak', `${poses.yH.ch.sc_r.elevate}° and ${poses.yH.ch.sc_r.protract}° (upward rotation)`);
set('Elbow extension', 'setup', `≈${Math.round(rep.elbow[1])}°`); set('Elbow extension', 'peak', `≈${Math.round(rep.elbow[0])}° at the top`);
set('Trunk', 'setup', `Upright on the bench (hip ${Math.round(hip)}°)`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Goalpost 1 s'); set('Tempo', 'peak', '1.5 s up, 0.5 s reach, 1.5 s down');
F.write(ex);
console.log('  ', JSON.stringify({ elbow: rep.elbow, handH: rep.handH, floor: rep.floor, slide: rep.slide, jump: rep.jump, err: rep.err }));
