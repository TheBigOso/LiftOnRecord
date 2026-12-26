// Negative Push-up: the
// eccentric-only push-up. High plank, hands a little wider than the shoulders, body in one straight line on the balls of
// the feet. Lower as one piece as slowly as possible (about 4 s) until the chest is just above the floor, pause, then get
// back to the top the easiest way (a knee push-up or a quick press); the animation shows a quick press back up. The push-up
// geometry (planted palms and feet, rigid body line) is push.js, as in author-push-up.js. Bilateral, body weight.
const L = require('./lib');
const { r1, clone } = L;
const F = require('./families/b7-23');
const { makePush } = require('./families/push');

const m = F.meta({
  id: 'negative-push-up', name: 'Negative Push-up', aliases: ['Eccentric push-up', 'Slow-lowering push-up', 'Push-up negatives', 'Tempo push-up (lowering only)'],
  bodyPart: 'Chest, front shoulders and triceps', secondary: ['Core', 'Serratus anterior'], equipment: ['Body weight', 'Exercise mat (optional)'],
  mechanics: 'Compound (eccentric horizontal press, closed chain)', plane: 'Sagittal', laterality: 'Bilateral',
  muscles: { target: ['pec*', 'triceps*', 'ant_deltoid*'], synergist: ['serratus*', 'lat_deltoid*'], stabilizer: ['core', 'obliques*', 'quads*', 'glute_max*'] },
  notes: { pec: 'Controls the lowering as it lengthens (eccentric).', triceps: 'Brakes the elbows as they bend.', ant_deltoid: 'Controls the upper arm as it travels back.', serratus: 'Holds the shoulder blades against the ribs (Ludewig 2004 push-up serratus work).', lat_deltoid: 'Steadies the shoulder.', core: 'Keeps the body in one straight line.', obliques: 'Stop the hips twisting or sagging.', quads: 'Keep the knees straight.', glute_max: 'Keeps the hips level.' },
  breathing: ['Breathe in steadily through the slow lowering, out on the way back up.', 'About 4 s down'],
  rx: ['3-4', '3-6 slow lowerings', 'About 4 s down, short pause, any return', '2-3 times a week', 'Slower lowering (5-6 s), then full push-ups'],
  phases: [['setup', 'High plank', 0, 0.8, 'natural', 0.3, 'High plank, hands a little wider than the shoulders, body in one straight line.'],
    ['lower', 'Lower slowly', 0.8, 4.8, 'inhale', 0.8, 'Lower as slowly as you can, about 4 s, elbows about 45 degrees from the body.'],
    ['bottom', 'Pause', 4.8, 5.2, 'natural', 0.75, 'Pause with the chest just above the floor.'],
    ['press', 'Back to the top', 5.2, 6.2, 'exhale', 0.6, 'Get back to the top the easiest way: drop the knees and push, or press up.'],
    ['reset', 'Reset', 6.2, 7, 'natural', 0.3, 'Reset the plank, then lower again.']],
  mistakes: [['Dropping fast at the end', 'Keep the speed even all the way down.'], ['Hips sagging', 'Squeeze the glutes and brace; one straight line.'], ['Elbows flaring wide', 'Keep the elbows about 45 degrees from the body.'], ['Head dropping', 'Neck long, eyes just ahead of the hands.']],
  kin: [['Elbow flexion', 'From straight to about 90 degrees or more at the bottom (Kim 2016 push-up)', ['kim2016']], ['Lowering time', 'About 3-5 s (clinical opinion)'], ['Body line', 'Straight from the heels to the head (clinical opinion)'], ['Hand width', 'A little wider than the shoulders (Kim 2016)', ['kim2016']], ['Tempo', 'Slow down, any return (clinical opinion)']],
  sources: ['kim2016', 'ludewig2004'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Wrist discomfort: use push-up handles or fists.'], modify: ['Hands on a bench (incline negatives).', 'Knees down.'], regressions: ['Incline push-up.', 'Close-grip push-up on knees.'], progressions: ['Push-up.', 'Slower or paused negatives.'] },
  guides: [{ id: 'chestPath', kind: 'path', joint: 'neck_c7', from: 0.8, to: 4.8, label: 'Slow lowering' }], camera: 'threeQuarter',
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [183, 0.6, 61] }],
});
const HAND_X = 46, HAND_Z = 25, BOT_CHEST = 9;
const P = makePush({ handY: 0, handZ: HAND_Z, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const T = { hold: 0.8, down: 4.0, pause: 0.4, up: 1.0, D: 7.0 };
const { poses, keyframes } = P.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T, nDown: 8, nUp: 4 });
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(m.exercise), camera: m.camera, props: m.props, contacts: P.contacts,
  timeline: m.timeline, poses, keyframes, activation: m.activation, guides: m.guides, checks: clone(m.checks) };
ex.checks.plantedContacts = ['arm_r', 'arm_l', 'leg_r', 'leg_l'];
const sw = P.sweep(ex), top = P.stats(poses.top), bot = P.stats(poses.bottom);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(90 - top.bodyAng - 4), max: Math.ceil(90 - bot.bodyAng + 4) };
const set = F.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(top.elbow)} (straight, not locked)`); set('Elbow flexion', 'peak', `${d(bot.elbow)} at the bottom (chest ${BOT_CHEST} cm above the floor)`);
set('Lowering time', 'setup', 'Top 0.8 s'); set('Lowering time', 'peak', `${T.down} s from the top to the bottom, evenly`);
set('Body line', 'setup', `Trunk ${d(top.bodyAng)} above horizontal; trunk-to-leg bend ${top.bend.toFixed(1)}°`); set('Body line', 'peak', `Trunk ${d(bot.bodyAng)}; bend ${bot.bend.toFixed(1)}°`);
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(top.shW)} cm)`); set('Hand width', 'peak', 'Unchanged (hands planted)');
set('Tempo', 'setup', 'Top 0.8 s'); set('Tempo', 'peak', `${T.down} s down, ${T.pause} s pause, ${T.up} s back up, ${r1(T.D - T.hold - T.down - T.pause - T.up)} s at the top`);
F.write(ex);
console.log('  ', JSON.stringify({ sw, measure: ex.checks.measure, topBody: top.bodyAng, botBody: bot.bodyAng }));
if (sw.arm > 0.05 || sw.leg > 0.05) { console.error('FAIL: planted contact slides'); process.exitCode = 1; }
