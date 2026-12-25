// Push-up Pull: a full push-up (high
// plank on the balls of the feet, hands a little wider than the shoulders, body in one line); at the top of each rep one
// hand pulls up off the floor in a rowing motion, elbow driving up and back until the hand is beside the lower ribs, then
// plants again (a bodyweight renegade row); right after the first rep, left after the second. Feet set wider for balance.
// Push-up keys from b4-floorpush makePushG (palms and feet planted); the pull from b7-25 pushLift (body shift, free arm
// fitted FK, then the wrist beside the ribs with a neutral hand); the left pull is the exact mirror of the right.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B = require('./families/b4-floorpush');
const S = require('./families/b7-25');

const ID = 'push-up-pull';
const T = { hold: 0.3, down: 1.4, pause: 0.1, up: 1.0, D: 2.85 }, A = 1.4, t3 = T.hold + T.down + T.pause + T.up;
const ph = [T.hold, T.hold + T.down + T.pause, t3, t3 + A, t3 + A + T.hold + T.down + T.pause, 2 * t3 + A, 2 * t3 + 2 * A, 2 * t3 + 2 * A + 0.2].map((v) => +v.toFixed(2));
const meta = S.pushSpec({
  id: ID, name: 'Push-up Pull', url: '',
  aliases: ['Push-up to row', 'Bodyweight renegade row push-up', 'Push-up with alternating pull'], laterality: 'Bilateral, alternating pulls',
  muscles: { target: ['pec*', 'triceps*', 'ant_deltoid*'], synergist: ['serratus*', 'lats*', 'rhomboids_midtrap*', 'post_deltoid*'], stabilizer: ['core', 'obliques*', 'glute_max*', 'quads*'] },
  notes: { pec: 'Main mover in the push-up.', triceps: 'Straightens the elbows.', ant_deltoid: 'Flexes the shoulders in the press.', serratus: 'Holds the shoulder blades on the ribs, hardest on the one-hand support.', lats: 'Pull the elbow up and back in the row.', rhomboids_midtrap: 'Squeeze the shoulder blade back in the row.', post_deltoid: 'Draws the elbow back.', core: 'Keeps the body in one line.', obliques: 'Stop the trunk twisting when one hand is up.', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the legs straight.' },
  breathing: ['Breathe in as you lower, out as you press; breathe out again as you pull.', 'About 2.8 s per push-up plus 1.4 s per pull'],
  rx: ['3', '6-10 (each with a pull)', '1.5-0-1-pull', '2-3 times a week', 'Dumbbell renegade row push-up'],
  phases: [
    ['setup', 'High plank', 0, ph[0], 'natural', 0.4, 'High plank: hands a little wider than the shoulders, on the balls of the feet, body in one line.'],
    ['lower', 'Lower', ph[0], ph[1], 'inhale', 0.75, 'Lower as one piece until the chest is just above the floor.'],
    ['press', 'Press up', ph[1], ph[2], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['pullR', 'Right hand pulls', ph[2], ph[3], 'exhale', 0.7, 'Shift onto the left hand and row the right hand up beside the ribs, elbow back; plant it again.'],
    ['lower2', 'Lower again', ph[3], ph[4], 'inhale', 0.75, 'Next rep: lower as one piece.'],
    ['press2', 'Press up', ph[4], ph[5], 'exhale', 0.9, 'Press back up.'],
    ['pullL', 'Left hand pulls', ph[5], ph[6], 'exhale', 0.7, 'Now row with the left hand; hips stay square to the floor.'],
    ['reset', 'Top', ph[6], ph[7], 'natural', 0.4, 'Arms straight; go again.'],
  ],
  mistakes: [['Hips twisting open on the pull', 'Keep the hips square to the floor; widen the feet.'], ['Hips sagging', 'Squeeze the glutes and keep one line.'], ['Yanking the hand up', 'Pull with the elbow, smoothly.'], ['Elbows flaring wide in the push-up', 'Keep them about 45 degrees from the body.']],
  safety: { regressions: ['Push-up without the pull.', 'Plank with alternating pulls.'], progressions: ['Dumbbell renegade row.', 'Feet closer together.'] },
});
const HAND_X = 46, HAND_Z = 25, BOT_CHEST = 11;
const F = B.makePushG({ handY: 0, handZ: HAND_Z, ankleZ: 16, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const tgt = (W) => [r1(W.shoulder_r.p[0] - 24), r1(W.shoulder_r.p[1] - 14), r1(W.shoulder_r.p[2] + 4)];   // wrist beside the lower ribs
const lift = S.pushLift(F, rep.poses.top, { shift: 0.8, roll: -0.8, drop: 1.0, up: 12, act: (W) => ({ att: true, at: tgt(W), wrist: { pron: 90, flex: 0, dev: 0 }, guess: [-40, 40, 0] }) });
const { poses, keyframes } = S.twoRepsWithAction(rep, lift, ph);
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
X.pushKin(H.setKin(ex), top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm): about ${Math.round((100 * 2 * HAND_Z) / s.shW)}% of shoulder width` });
H.setKin(ex)('Tempo', 'peak', `${T.down} s down, ${T.up} s up, then a ${A} s one-hand pull; two reps per loop (right hand, then left)`);
ex.checks.plantedContacts = ['leg_r', 'leg_l'];
const pk = X.fitMeasure(ex, 'trunkFlexion');
const Wt = L.fk(poses.actR, F.contacts), tapErr = r1(V.len(V.sub(Wt.wrist_r.p, tgt(Wt))));
console.log(`Push-up Pull: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} tapErr ${tapErr} wristY ${r1(Wt.wrist_r.p[1])} chest ${r1(F.chestMinY(Wt))}`);
X.finishChecks(ex, ID, { slide: sw.leg, floor: sw.floor });
if (sw.arm > 0.1) { console.error('FAIL: planted hand slides'); process.exitCode = 1; }
if (tapErr > 3) { console.error('FAIL: pull misses its target'); process.exitCode = 1; }
