// Chest Pull Back: standing
// tall, feet hip width. Arms raised in front at chest height with the elbows bent and the hands in front of the chest,
// palms down. The elbows pull back level with the shoulders (bent-arm horizontal abduction) as the shoulder blades
// squeeze together and the chest opens; short squeeze, then the arms return to the front. Bilateral, body weight. Feet
// planted; arm keys in the trunk frame (b7-23.js armKey).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');

const m = F.meta({
  id: 'chest-pull-back', name: 'Chest Pull Back', aliases: ['Standing elbow pull back', 'Bent-arm pull back', 'Chest opener pull', 'Standing scapular squeeze with elbows up'],
  bodyPart: 'Upper back (rhomboids, middle trapezius) and rear shoulders', secondary: ['Chest (stretched)'],
  mechanics: 'Isolation (bent-arm horizontal abduction with scapular retraction, standing)', plane: 'Transverse', laterality: 'Bilateral',
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*'], synergist: ['infraspinatus*', 'lat_deltoid*'], stabilizer: ['core', 'upper_traps*'], lengthened: ['pec*', 'ant_deltoid*'] },
  notes: { rhomboids_midtrap: 'Squeeze the shoulder blades together as the elbows travel back (Oyama 2010 retraction).', post_deltoid: 'Pulls the raised elbows back (horizontal abduction).', infraspinatus: 'Holds the upper arm steady as it moves back.', lat_deltoid: 'Keeps the elbows up at shoulder height.', core: 'Keeps the ribs down; no leaning back.', upper_traps: 'Should stay quiet: shoulders down.', pec: 'Stretched as the chest opens.' },
  breathing: ['Breathe in as the elbows pull back and the chest opens, out as the arms return.', 'About 1 s back, 1 s squeeze, 1 s forward'],
  rx: ['2-3', '12-15', 'About 1 s back, 1 s squeeze, 1 s forward', 'Daily to 4 times a week', 'Longer squeezes, then a light band pulled apart'],
  phases: [['setup', 'Arms up in front', 0, 1, 'natural', 0.15, 'Stand tall, arms raised in front at chest height, elbows bent, hands in front of the chest, palms down.'],
    ['pull', 'Pull back', 1, 2, 'inhale', 0.7, 'Pull the elbows back level with the shoulders and squeeze the shoulder blades together.'],
    ['squeeze', 'Squeeze', 2, 3, 'natural', 0.8, 'Hold the squeeze, chest open, shoulders down.'],
    ['return', 'Return', 3, 4, 'exhale', 0.2, 'Bring the arms back to the front.'],
    ['reset', 'Reset', 4, 4.6, 'natural', 0.15, 'Stay tall, then repeat.']],
  mistakes: [['Leaning back', 'Keep the ribs down; only the arms and shoulder blades move.'], ['Elbows dropping', 'Keep the elbows level with the shoulders.'], ['Shrugging', 'Shoulders away from the ears.'], ['Poking the chin forward', 'Neck long, chin level.']],
  kin: [['Arm position', 'Elbows bent and level with the shoulders (clinical opinion)'], ['Elbow travel', 'Elbows move back to about the line of the shoulders or a little behind (clinical opinion)'], ['Shoulder blade retraction', 'About 15-20 degrees of clavicle retraction (Oyama 2010)', ['oyama2010']], ['Trunk', 'Upright, unchanged (clinical opinion)'], ['Tempo', 'About 1 s back, 1 s squeeze, 1 s forward (clinical opinion)']],
  sources: ['oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Front-of-shoulder discomfort: smaller range, elbows a little lower.'], modify: ['Elbows a little lower.', 'Smaller range.'], regressions: ['Seated scapula adduction.'], progressions: ['Band pull-apart.', 'Floor T raise.'] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 1, to: 2, label: 'Elbows pull back' }], camera: 'threeQuarter',
  cameraOver: { threeQuarter: { yaw: -40, pitch: 18, label: '3/4' } },
});
const B = F.standing();
const G = { plane: 70, elev: 85, axial: 60, flex: 95, pron: 90 };
const k = (pl, fpl, f) => ({ up: [84, pl], fore: [92, fpl], palm: [0, -1, 0], wPalm: 2, sc: { protract: r1(6 - 22 * f), elevate: 2 }, guess: G });
const keys = { front: k(72, 140, 0), mid: k(35, 105, 0.5), back: k(-12, 70, 1), backH: k(-15, 68, 1.05) };
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, contacts: B.contacts, planted: B.planted, keys,
  seq: [[0, 'front'], [1, 'front'], [1.5, 'mid'], [2, 'back'], [3, 'backH'], [3.5, 'mid'], [4, 'front'], [4.6, 'front']],
  measure: 'auto',
  probe: { elbowH: (W) => W.elbow_r.p[1] - W.shoulder_r.p[1], elbowX: (W) => W.elbow_r.p[0] - W.shoulder_r.p[0], handZ: (W) => W.wrist_r.p[2] },
  extra: (e, r) => [r.handZ[0] < 7 && `hands cross the midline (${r.handZ[0]})`],
});
const set = F.setKin(ex), W0 = L.fk(poses.front, B.contacts), W1 = L.fk(poses.backH, B.contacts);
const el = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
set('Arm position', 'setup', `Elbows ≈${el(W0)}° bent, ${r1(W0.shoulder_r.p[1] - W0.elbow_r.p[1])} cm below the shoulder joint, hands ${r1(2 * W0.wrist_r.p[2])} cm apart in front of the chest`); set('Arm position', 'peak', `Elbows ≈${el(W1)}°`);
set('Elbow travel', 'setup', `Elbows ${r1(W0.elbow_r.p[0] - W0.shoulder_r.p[0])} cm in front of the shoulder joint`); set('Elbow travel', 'peak', `${r1(W1.shoulder_r.p[0] - W1.elbow_r.p[0])} cm behind it`);
set('Shoulder blade retraction', 'setup', `Clavicle protraction ${poses.front.ch.sc_r.protract}°`); set('Shoulder blade retraction', 'peak', `${poses.backH.ch.sc_r.protract}° (${r1(poses.front.ch.sc_r.protract - poses.backH.ch.sc_r.protract)}° of retraction)`);
set('Trunk', 'setup', 'Upright, feet planted'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Arms up 1 s'); set('Tempo', 'peak', '1 s back, 1 s squeeze, 1 s forward');
F.write(ex);
console.log('  ', JSON.stringify({ elbowH: rep.elbowH, elbowX: rep.elbowX, handZ: rep.handZ, floor: rep.floor, slide: rep.slide, jump: rep.jump, err: rep.err }));
