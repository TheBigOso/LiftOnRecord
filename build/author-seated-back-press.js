// Seated Back Press:
// sitting tall on the end of a flat bench, feet flat. Arms in a goalpost: upper arms
// out to the sides at shoulder height, elbows bent 90 degrees, forearms vertical, palms forward. The elbows and hands
// press back a few cm as the shoulder blades squeeze together, hold, release. Bilateral, body weight. Feet planted;
// arm keys in the trunk frame (b7-23.js armKey); the seat is a flat bench (b4-shoulders3 seatedFlat).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');

const m = F.meta({
  id: 'seated-back-press', name: 'Seated Back Press', aliases: ['Seated goalpost press back', 'Seated cactus arms squeeze', 'Seated 90-90 retraction', 'Seated W squeeze (goalpost)'],
  bodyPart: 'Upper back (middle trapezius, rhomboids) and rear shoulders', secondary: ['Rotator cuff'], equipment: ['Body weight', 'Bench or chair'],
  mechanics: 'Isolation (scapular retraction with the arms held at 90 degrees abduction and external rotation, seated)', plane: 'Transverse', laterality: 'Bilateral',
  muscles: { target: ['rhomboids_midtrap*'], synergist: ['post_deltoid*', 'infraspinatus*', 'lat_deltoid*'], stabilizer: ['spinal_extensors*', 'upper_traps*'], lengthened: ['pec*'] },
  notes: { rhomboids_midtrap: 'Squeeze the shoulder blades together to press the arms back (Oyama 2010 retraction).', post_deltoid: 'Moves the raised upper arm back.', infraspinatus: 'Holds the forearms upright (external rotation).', lat_deltoid: 'Holds the elbows up at shoulder height.', spinal_extensors: 'Keep the trunk tall.', upper_traps: 'Should stay quiet: shoulders down.' },
  breathing: ['Breathe out as the arms press back, steadily in the hold.', 'About 1 s back, 3 s hold, 1 s release'],
  rx: ['2-3', '10-12', 'About 1 s back, 3 s hold, 1 s release', 'Daily to 4 times a week', 'Longer holds, then the prone W raise'],
  phases: [['setup', 'Goalpost arms', 0, 1, 'natural', 0.2, 'Sit tall, upper arms out at shoulder height, elbows bent 90 degrees, forearms up, palms forward.'],
    ['press', 'Press back', 1, 2, 'exhale', 0.7, 'Press the elbows and hands back and squeeze the shoulder blades together.'],
    ['hold', 'Hold', 2, 5, 'natural', 0.75, 'Hold, chest tall, shoulders down.'],
    ['release', 'Release', 5, 6, 'inhale', 0.2, 'Release forward to the start.'],
    ['reset', 'Reset', 6, 6.6, 'natural', 0.2, 'Stay tall, then repeat.']],
  mistakes: [['Arching the lower back', 'Keep the ribs down; the movement is at the shoulder blades.'], ['Elbows dropping', 'Keep the elbows at shoulder height.'], ['Shrugging', 'Shoulders away from the ears.'], ['Chin poking forward', 'Neck long.']],
  kin: [['Arm position', 'Upper arms at about shoulder height, elbows about 90 degrees, forearms vertical (clinical opinion)'], ['Shoulder blade retraction', 'About 15-20 degrees of clavicle retraction (Oyama 2010)', ['oyama2010']], ['Arm travel', 'Elbows move back a few cm (clinical opinion)'], ['Trunk', 'Upright on the seat (clinical opinion)'], ['Tempo', 'About 1 s back, 3 s hold, 1 s release (clinical opinion)']],
  sources: ['oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Pinching at the top of the shoulder: lower the elbows a little below shoulder height.'], modify: ['Elbows a little lower.', 'Shorter holds.'], regressions: ['Seated scapula adduction.'], progressions: ['Floor W raise.', 'Seated overhead reach press.'] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 1, to: 2, label: 'Elbows press back' }], camera: 'threeQuarter', measure: 'hipFlexion',
  cameraOver: { threeQuarter: { yaw: -50, pitch: 16, label: '3/4' } },
});
const B = F.seated();
const k = (pl, f) => ({ up: [88, pl], fore: [178, pl], palm: [1, 0, 0], wPalm: 2, sc: { protract: r1(4 - 20 * f), elevate: 0 }, guess: { plane: 5, elev: 88, axial: -80, flex: 90, pron: 90 } });
const keys = { start: k(10, 0), mid: k(-2, 0.5), back: k(-12, 1), backH: k(-13, 1.05) };
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, contacts: B.contacts, planted: B.planted, props: B.props, keys,
  seq: [[0, 'start'], [1, 'start'], [1.5, 'mid'], [2, 'back'], [5, 'backH'], [5.5, 'mid'], [6, 'start'], [6.6, 'start']],
  probe: { elbowH: (W) => W.elbow_r.p[1] - W.shoulder_r.p[1], elbowX: (W) => W.elbow_r.p[0] }, measure: { name: 'hipFlexion', min: 0, max: 0 },
});
const hip = poses.start.ch.hip_r.flex; ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hip - 4), max: Math.ceil(hip + 4) };
const set = F.setKin(ex), W0 = L.fk(poses.start, B.contacts), W1 = L.fk(poses.backH, B.contacts);
const el = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
set('Arm position', 'setup', `Elbows ≈${el(W0)}°, ${r1(W0.shoulder_r.p[1] - W0.elbow_r.p[1])} cm below the shoulder joints, forearms vertical`); set('Arm position', 'peak', 'Unchanged');
set('Shoulder blade retraction', 'setup', `Clavicle protraction ${poses.start.ch.sc_r.protract}°`); set('Shoulder blade retraction', 'peak', `${poses.backH.ch.sc_r.protract}° (${r1(poses.start.ch.sc_r.protract - poses.backH.ch.sc_r.protract)}° of retraction)`);
set('Arm travel', 'setup', 'Elbows a little in front of the shoulders'); set('Arm travel', 'peak', `Elbows ${r1(W0.elbow_r.p[0] - W1.elbow_r.p[0])} cm further back`);
set('Trunk', 'setup', `Upright on the bench (hip ${Math.round(hip)}°)`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Arms up 1 s'); set('Tempo', 'peak', '1 s back, 3 s hold, 1 s release');
F.write(ex);
console.log('  ', JSON.stringify({ elbowH: rep.elbowH, elbowX: rep.elbowX, floor: rep.floor, slide: rep.slide, jump: rep.jump, err: rep.err }));
